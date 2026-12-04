import { describe, expect, it } from "vitest";
import type { GhostMetadata, PendingRewardChoice } from "../../../schemas";
import { createTestRunState } from "../../../test/createTestRunState";
import { createPendingRewardChoice } from "./createPendingRewardChoice";
import { getItemInstanceDefinition } from "../../items/getItemInstanceDefinition";

describe("createPendingRewardChoice", () => {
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
		expect(first.options.slice(0, 2)).toEqual(laterZone.options.slice(0, 2));

		for (const option of first.options.slice(0, 2)) {
			expect(option.type).toBe("item");
			if (option.type === "item") {
				expect(["epic", "legendary"]).toContain(
					getItemInstanceDefinition(option.item).rarity,
				);
			}
		}

		const legendaries = first.options.flatMap((option) =>
			option.type === "item" && option.item.type === "static" ? [option.item.itemId] : [],
		);

		expect(new Set(legendaries).size).toBe(legendaries.length);
	});

	it.each([2, 4, 10, 12, 20, 100])(
		"shares the zone-%i baseline between bosses and zero-kill ghosts",
		(zoneNumber) => {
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

			if (zoneNumber >= 20) {
				for (const option of baseline.options) {
					if (option.type === "item") {
						expect(["epic", "legendary"]).toContain(
							getItemInstanceDefinition(option.item).rarity,
						);
					}
				}
			}
		},
	);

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
