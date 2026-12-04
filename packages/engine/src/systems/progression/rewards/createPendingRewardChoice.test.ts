import { afterEach, describe, expect, it, vi } from "vitest";
import type { GhostMetadata, PendingRewardChoice } from "../../../schemas";
import { createTestRunState } from "../../../test/createTestRunState";
import { createPendingRewardChoice } from "./createPendingRewardChoice";
import { ITEM_RARITY_WEIGHTS_BY_LOOT_TIER } from "../../items/itemGenerationWeights";
import * as itemGeneration from "../../items/createRandomItemInstance";

describe("createPendingRewardChoice", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it.each([
		[19, 23],
		[20, 24],
		[21, 25],
	])("adds each of the ghost's %i kills to the equipment tier", (kills, lootTier) => {
		const state = createTestRunState();
		const generateItem = vi.spyOn(itemGeneration, "createRandomItemInstance");

		createPendingRewardChoice({
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			zoneNumber: 4,
			battleNumber: 35,
			combat: {
				encounterType: "ghost",
				ghost: { username: "Owner", source: "player", kills },
			},
			pendingRewardChoice: null,
		});

		expect(generateItem.mock.calls.map(([input]) => input.lootTier)).toEqual([
			lootTier,
			lootTier,
		]);
	});

	it("uses the current zone and frozen kills for deterministic ghost rewards", () => {
		const state = createTestRunState();
		const ghost: GhostMetadata = {
			username: "Owner",
			source: "player",
			kills: 16,
		};

		const input = {
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			zoneNumber: 15,
			battleNumber: 145,
			combat: {
				encounterType: "ghost" as const,
				ghost,
			},
			pendingRewardChoice: null,
		};

		const first = createPendingRewardChoice(input)!;
		const laterZone = createPendingRewardChoice({ ...input, zoneNumber: 25 })!;

		expect(first).toEqual(createPendingRewardChoice(input));
		expect(first.options[2]).toEqual({ type: "gold", amount: 3100 });
		expect(laterZone.options[2]).toEqual({ type: "gold", amount: 4100 });
		expect(first.options.slice(0, 2).map((option) => option.type)).toEqual(["item", "item"]);

		const legendaries = first.options.flatMap((option) =>
			option.type === "item" && option.item.type === "static" ? [option.item.itemId] : [],
		);

		expect(new Set(legendaries).size).toBe(legendaries.length);
	});

	it.each([
		2,
		4,
		10,
		12,
		ITEM_RARITY_WEIGHTS_BY_LOOT_TIER.length,
		ITEM_RARITY_WEIGHTS_BY_LOOT_TIER.length + 1,
	])("shares the zone-%i baseline between bosses and zero-kill ghosts", (zoneNumber) => {
		const state = createTestRunState();
		const ghost: GhostMetadata = {
			username: "Owner",
			source: "player",
			kills: 0,
		};
		const input = {
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			zoneNumber,
			battleNumber: zoneNumber * 10,
			combat: { encounterType: "ghost" as const, ghost },
			pendingRewardChoice: null,
		};

		const reward = createPendingRewardChoice(input)!;
		const baseline = createPendingRewardChoice({
			...input,
			combat: { encounterType: "boss", ghost: null },
		})!;

		expect(reward).toEqual(baseline);
		expect(reward.options[2]).toEqual({ type: "gold", amount: zoneNumber * 100 });
	});

	it("does not create choices for standard encounters", () => {
		const state = createTestRunState();

		expect(
			createPendingRewardChoice({
				runId: state.id,
				seed: state.seed,
				hero: state.hero,
				zoneNumber: state.zoneNumber,
				battleNumber: state.battleNumber,
				combat: { encounterType: "standard", ghost: null },
				pendingRewardChoice: null,
			}),
		).toBeNull();
	});

	it("creates deterministic boss choices with two items and scaled gold", () => {
		const state = createTestRunState();
		const input = {
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			zoneNumber: 1,
			battleNumber: 10,
			combat: { encounterType: "boss" as const, ghost: null },
			pendingRewardChoice: null,
		};

		const first = createPendingRewardChoice(input);
		const second = createPendingRewardChoice(input);

		expect(first).toEqual(second);
		expect(first?.options).toEqual([
			expect.objectContaining({ type: "item" }),
			expect.objectContaining({ type: "item" }),
			{ type: "gold", amount: 100 },
		]);
	});

	it("preserves an existing pending choice and RNG state", () => {
		const state = createTestRunState();
		const pendingRewardChoice: PendingRewardChoice = {
			options: [
				{ type: "gold" as const, amount: 10 },
				{ type: "gold" as const, amount: 20 },
				{ type: "gold" as const, amount: 30 },
			],
		};

		const result = createPendingRewardChoice({
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			zoneNumber: 1,
			battleNumber: 10,
			combat: { encounterType: "boss", ghost: null },
			pendingRewardChoice,
		});

		expect(result).toEqual(pendingRewardChoice);
	});
});
