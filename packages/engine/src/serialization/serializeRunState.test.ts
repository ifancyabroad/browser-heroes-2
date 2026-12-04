import { describe, expect, it } from "vitest";

import { applyAction } from "../actions";
import {
	createTestRunState,
	createTestCombatState,
	createTestVictoryState,
	modifyTestRunState,
} from "../test/createTestRunState";
import { getLevelUpOptionCandidates } from "../systems/progression/levelUp/getLevelUpOptionCandidates";
import { deserializeRunStateJson } from "./deserializeRunState";
import { serializeRunState } from "./serializeRunState";

describe("serializeRunState", () => {
	it.each(["aggressive", "defensive"] as const)("round trips legacy %s tactics", (tactic) => {
		const state = createTestCombatState();
		if (!state.combat) {
			throw new Error("Expected test combat");
		}
		state.combat.enemy.tactic = tactic;
		expect(deserializeRunStateJson(serializeRunState(state))).toEqual({ ok: true, state });
	});

	it("round trips a valid initial state", () => {
		const state = createTestRunState();
		expect(state.phase).toBe("town");

		expect(deserializeRunStateJson(serializeRunState(state))).toEqual({
			ok: true,
			state,
		});
	});

	it("round trips a state after an action", () => {
		const state = createTestCombatState();
		state.combat!.player.combatStats.initiative = 13;
		state.combat!.enemy.combatStats.initiative = 15;

		const result = applyAction(state, { type: "PLAYER_SKIP_TURN" });

		expect(result.ok).toBe(true);
		expect(deserializeRunStateJson(serializeRunState(result.state))).toEqual({
			ok: true,
			state: result.state,
		});
	});

	it("preserves frozen ghost metadata and the next combat action", () => {
		const state = createTestCombatState();
		state.combat!.encounterType = "ghost";
		state.combat!.ghost = { username: "Ghost Owner", source: "player", kills: 16 };
		state.combat!.enemy.sourceId = "ghost-id";

		const restored = deserializeRunStateJson(serializeRunState(state));

		expect(restored).toEqual({ ok: true, state });

		if (!restored.ok) {
			throw new Error(restored.error);
		}

		expect(applyAction(restored.state, { type: "PLAYER_BASIC_ATTACK" })).toEqual(
			applyAction(state, { type: "PLAYER_BASIC_ATTACK" }),
		);
	});

	it("preserves level-up reroll context and its next offer", () => {
		const baseState = createTestVictoryState();
		const state = modifyTestRunState(baseState, (draft) => {
			draft.hero.pendingLevelUp = {
				level: 3,
				hpGain: 9,
				rerollIndex: 2,
				options: getLevelUpOptionCandidates(draft.hero.classId, 3)
					.map(({ option }) => option)
					.slice(0, 3),
			};
		});
		const restored = deserializeRunStateJson(serializeRunState(state));

		expect(restored.ok).toBe(true);
		if (!restored.ok) {
			throw new Error(restored.error);
		}
		expect(restored.state.hero.pendingLevelUp?.rerollIndex).toBe(2);
		expect(applyAction(restored.state, { type: "REROLL_LEVEL_UP" })).toEqual(
			applyAction(state, { type: "REROLL_LEVEL_UP" }),
		);
	});

	it("replays identically after saving and loading", () => {
		const state = createTestCombatState();
		state.hero.consumables.explosivePotion = 2;
		const restored = deserializeRunStateJson(serializeRunState(state));
		expect(restored.ok).toBe(true);
		if (!restored.ok) {
			throw new Error(restored.error);
		}
		const result = applyAction(state, {
			type: "PLAYER_USE_CONSUMABLE",
			consumableType: "explosivePotion",
		} as const);
		expect(
			applyAction(restored.state, {
				type: "PLAYER_USE_CONSUMABLE",
				consumableType: "explosivePotion",
			} as const),
		).toEqual(result);
		expect(deserializeRunStateJson(serializeRunState(result.state))).toEqual({
			ok: true,
			state: result.state,
		});
	});

	it.each(["speedPotion", "invisibilityPotion"] as const)(
		"preserves %s effects and deterministic resolution through save/load",
		(consumableType) => {
			const state = createTestCombatState();
			state.hero.consumables[consumableType] = 1;
			const first = applyAction(state, {
				type: "PLAYER_USE_CONSUMABLE",
				consumableType,
			});
			const restored = deserializeRunStateJson(serializeRunState(first.state));
			expect(restored.ok).toBe(true);
			if (!restored.ok) {
				throw new Error(restored.error);
			}
			expect(applyAction(restored.state, { type: "PLAYER_SKIP_TURN" })).toEqual(
				applyAction(first.state, { type: "PLAYER_SKIP_TURN" }),
			);
		},
	);
});
