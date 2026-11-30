import { describe, expect, it } from "vitest";

import { createTestCombatState } from "../test/createTestRunState";
import { deserializeRunState, deserializeRunStateJson } from "./deserializeRunState";

describe("deserializeRunState", () => {
	it("rejects combatants missing required traits", () => {
		const state = createTestCombatState();
		const missingTraits = JSON.stringify(state, (key, value) =>
			key === "traits" ? undefined : value,
		);

		expect(deserializeRunStateJson(missingTraits).ok).toBe(false);
	});

	it("preserves traits on a current-format round trip", () => {
		const state = createTestCombatState();
		if (!state.combat) {
			throw new Error("Expected combat state");
		}
		state.combat.player.combatStats.traits = [
			"criticalHitImmunity",
			"stunImmunity",
			"silenceImmunity",
		];
		state.combat.enemy.activeEffects = [
			{
				id: "temporary-trait",
				type: "grantTrait",
				trait: "silenceImmunity",
				sourceCombatantId: state.combat.enemy.id,
				sourceSide: "enemy",
				source: {
					type: "skill",
					skillId: "armour",
					sourceName: "Test Trait",
					sourceEffectKey: "effect:0",
				},
				duration: { unit: "battles", remaining: 2 },
			},
		];

		const restored = deserializeRunStateJson(JSON.stringify(state));

		expect(restored.ok).toBe(true);
		if (!restored.ok) {
			throw new Error(restored.error);
		}
		expect(restored.state).toEqual(state);
	});

	it("rejects combatants missing required Initiative", () => {
		const state = createTestCombatState();
		const missingInitiative = JSON.stringify(state, (key, value) =>
			key === "initiative" ? undefined : value,
		);

		expect(deserializeRunStateJson(missingInitiative).ok).toBe(false);
	});

	it("returns a structured failure for invalid state", () => {
		const result = deserializeRunState({ version: 1 });

		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error).toBeTruthy();
		}
	});

	it("returns a stable failure for invalid JSON", () => {
		expect(deserializeRunStateJson("{")).toEqual({
			ok: false,
			error: "Invalid JSON",
		});
	});
});
