import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EngineEvent } from "@app/engine";
import { toWorldLogEvent } from "./worldLog.events";
import { subscribeToWorldLog } from "../notifications/worldLog";
import { createTestCombatState, createTestRunState } from "../test/createTestRun";

const model = vi.hoisted(() => ({
	create: vi.fn(),
	find: vi.fn(),
	findOne: vi.fn(),
	deleteMany: vi.fn(),
}));
vi.mock("../models/worldLog.model", () => ({ WorldLogModel: model }));
vi.mock("./publicIdentity.service", () => ({
	getRegisteredDisplayName: vi.fn().mockResolvedValue("Edgar"),
}));

import { getRegisteredDisplayName } from "./publicIdentity.service";
import {
	recordAndPublishWorldLog,
	getWorldLog,
	pruneWorldLog,
	publishWorldLog,
	recordWorldLog,
} from "./worldLog.service";

const state = createTestCombatState();
const victory: EngineEvent = {
	type: "COMBAT_ENDED",
	combatId: "combat",
	battleNumber: 10,
	encounterType: "boss",
	enemySourceId: "boss",
	outcome: "victory",
	turnNumber: 1,
	defeatedFinalBoss: false,
	completedEndlessCycle: false,
	finishingPlayerAction: null,
	reward: { gold: 1, xp: 1 },
};
const input = {
	runId: "run",
	userId: "owner",
	mode: "dailyChallenge" as const,
	state: createTestRunState(),
	sequence: 0,
	events: [{ type: "RUN_STARTED" }] as EngineEvent[],
};

describe("world log", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		model.create.mockImplementation(async (records) =>
			records.map((record: object, index: number) => ({ ...record, _id: String(index) })),
		);
		model.findOne.mockReturnValue({
			sort: () => ({ skip: () => ({ lean: async () => null }) }),
		});
	});

	it("maps boss victories once and distinguishes final victory from endless bosses", () => {
		expect(toWorldLogEvent(victory, state)).toMatchObject({
			type: "boss_defeated",
			finalBoss: false,
		});
		expect(
			toWorldLogEvent({ ...victory, battleNumber: 100, defeatedFinalBoss: true }, state),
		).toMatchObject({ finalBoss: true });
		expect(
			toWorldLogEvent({ ...victory, battleNumber: 200, completedEndlessCycle: true }, state),
		).toMatchObject({ finalBoss: false });
		expect(toWorldLogEvent({ ...victory, encounterType: "standard" }, state)).toBeNull();
	});

	it("announces ghost victories without also announcing a boss victory", () => {
		expect(toWorldLogEvent({ ...victory, encounterType: "ghost" }, state)).toEqual({
			type: "ghost_banished",
			enemyName: state.combat!.enemy.name,
		});
	});

	it.each(["standard", "boss", "ghost"] as const)(
		"retains the %s encounter type for death wording",
		(encounterType) => {
			expect(
				toWorldLogEvent({ ...victory, outcome: "defeat", encounterType }, state),
			).toMatchObject({
				type: "hero_died",
				encounterType,
			});
		},
	);

	it("records deaths, rest and retirement, but not ordinary activity", () => {
		expect(
			toWorldLogEvent(
				{
					type: "COMBAT_ENDED",
					combatId: "c",
					battleNumber: 7,
					encounterType: "ghost",
					enemySourceId: "g",
					outcome: "defeat",
					turnNumber: 3,
				},
				state,
			),
		).toEqual({
			type: "hero_died",
			battleNumber: 7,
			enemyName: state.combat!.enemy.name,
			encounterType: "ghost",
		});
		expect(
			toWorldLogEvent(
				{ type: "RESTED_AT_TOWN", cost: 2, hpRestored: 5 },
				{ ...state, day: 3 },
			),
		).toEqual({
			type: "hero_rested",
			day: 3,
		});
		expect(toWorldLogEvent({ type: "RUN_RETIRED" }, state)).toEqual({ type: "hero_retired" });
		expect(toWorldLogEvent({ type: "RETURNED_TO_TOWN" }, state)).toBeNull();
	});

	it("announces only acquired legendary equipment from either source", () => {
		const item = {
			itemInstanceId: "i",
			itemId: "legendary",
			itemName: "Legend",
			rarity: "legendary" as const,
		};
		for (const event of [
			{ type: "ITEM_BOUGHT", item, equipmentSlot: "mainHand", price: 1 },
			{ type: "REWARD_SELECTED", rewardType: "item", item, equipmentSlot: "mainHand" },
		] as EngineEvent[]) {
			expect(toWorldLogEvent(event, state)).toEqual({
				type: "legendary_acquired",
				itemName: "Legend",
			});
		}
		expect(
			toWorldLogEvent({ type: "REWARD_SELECTED", rewardType: "gold", amount: 5 }, state),
		).toBeNull();
	});

	it("persists public identity snapshots without a gameplay session with stable source keys", async () => {
		const entries = await recordWorldLog({
			...input,
			sequence: 4,
			events: [{ type: "COMBAT_TURN_RESOLVED" }, { type: "RUN_RETIRED" }],
		});
		expect(model.create).toHaveBeenCalledWith(
			[
				expect.objectContaining({
					sourceKey: "run:4:1",
					displayName: "Edgar",
					mode: "dailyChallenge",
				}),
			],
			{ ordered: true },
		);
		expect(entries[0]).toMatchObject({ id: "0", displayName: "Edgar" });
		expect(entries[0]).not.toHaveProperty("sourceKey");
		expect(entries[0]).not.toHaveProperty("userId");
	});

	it("records creation and skips empty/failed action event lists", async () => {
		await recordWorldLog(input);
		expect(model.create).toHaveBeenCalledWith(
			[
				expect.objectContaining({
					sourceKey: "run:0:0",
					event: { type: "hero_created" },
				}),
			],
			expect.anything(),
		);
		model.create.mockClear();
		expect(await recordWorldLog({ ...input, sequence: 1, events: [] })).toEqual([]);
		expect(model.create).not.toHaveBeenCalled();
	});

	it("records, broadcasts and prunes saved entries in the background task", async () => {
		const listener = vi.fn();
		const unsubscribe = subscribeToWorldLog(listener);
		try {
			await recordAndPublishWorldLog(input);
			expect(listener).toHaveBeenCalledExactlyOnceWith(
				expect.objectContaining({ id: "0", event: { type: "hero_created" } }),
			);
			expect(model.findOne).toHaveBeenCalledOnce();
		} finally {
			unsubscribe();
		}
	});

	it.each(["identity", "storage"])(
		"catches background %s failures without broadcasting unsaved events",
		async (failure) => {
			const log = vi.spyOn(console, "error").mockImplementation(() => {});
			const error = new Error(failure);
			const listener = vi.fn();
			const unsubscribe = subscribeToWorldLog(listener);
			try {
				if (failure === "identity") {
					vi.mocked(getRegisteredDisplayName).mockRejectedValueOnce(error);
				} else {
					model.create.mockRejectedValueOnce(error);
				}
				await expect(recordAndPublishWorldLog(input)).resolves.toBeUndefined();
				expect(listener).not.toHaveBeenCalled();
				expect(model.findOne).not.toHaveBeenCalled();
				expect(log).toHaveBeenCalledExactlyOnceWith("World log recording failed", error);
			} finally {
				unsubscribe();
				log.mockRestore();
			}
		},
	);

	it("keeps saved announcements when background cleanup fails", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const error = new Error("cleanup");
		model.findOne.mockImplementationOnce(() => {
			throw error;
		});
		const listener = vi.fn();
		const unsubscribe = subscribeToWorldLog(listener);
		try {
			await expect(recordAndPublishWorldLog(input)).resolves.toBeUndefined();
			expect(listener).toHaveBeenCalledOnce();
			expect(log).toHaveBeenCalledExactlyOnceWith("World log cleanup failed", error);
		} finally {
			unsubscribe();
			log.mockRestore();
		}
	});

	it("bounds reads and returns chronological public entries", async () => {
		const records = await recordWorldLog(input);
		const limit = vi.fn().mockReturnValue({
			lean: async () => [{ ...records[0], _id: "one", createdAt: new Date() }],
		});
		model.find.mockReturnValue({ sort: () => ({ limit }) });
		const entries = await getWorldLog();
		expect(limit).toHaveBeenCalledWith(50);
		expect(entries[0].id).toBe("one");
	});

	it("prunes only records older than the fiftieth entry, including timestamp ties", async () => {
		const cutoff = { _id: "fiftieth", createdAt: new Date("2020-01-01") };
		const skip = vi.fn().mockReturnValue({ lean: async () => cutoff });
		model.findOne.mockReturnValue({ sort: () => ({ skip }) });
		await pruneWorldLog();
		expect(skip).toHaveBeenCalledWith(49);
		expect(model.deleteMany).toHaveBeenCalledWith({
			$or: [
				{ createdAt: { $lt: cutoff.createdAt } },
				{ createdAt: cutoff.createdAt, _id: { $lt: cutoff._id } },
			],
		});
	});

	it("does not fail committed play when broadcasting fails", async () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		const entries = await recordWorldLog(input);
		const unsubscribe = subscribeToWorldLog(() => {
			throw Error("offline");
		});
		try {
			await expect(publishWorldLog(entries)).resolves.toBeUndefined();
			expect(model.findOne).toHaveBeenCalledTimes(1);
		} finally {
			unsubscribe();
		}
		expect(error).toHaveBeenCalled();
		error.mockRestore();
	});
});
