import { describe, expect, it } from "vitest";

import type { ActiveCombatEffect } from "../../../../schemas";
import { createTestCombatState } from "../../../../test/createTestRunState";
import { carryBattleEffects } from "./carryBattleEffects";
import { hasTrait } from "../../combatants/hasTrait";

describe("carryBattleEffects", () => {
	it("carries trait grants until their final battle without changing passive traits", () => {
		const previous = createTestCombatState().combat!.player;
		previous.activeEffects = [
			createEffect({ id: "trait", type: "grantTrait", trait: "silenceImmunity" }),
		];
		const next = {
			...previous,
			id: "next-player",
			activeEffects: [],
			combatStats: { ...previous.combatStats, traits: ["stunImmunity" as const] },
		};

		const secondBattle = carryBattleEffects(previous, next);
		expect(hasTrait(secondBattle, "silenceImmunity")).toBe(true);
		expect(secondBattle.activeEffects[0]).toMatchObject({
			sourceCombatantId: next.id,
			duration: { unit: "battles", remaining: 2 },
		});
		const thirdBattle = carryBattleEffects(secondBattle, next);
		expect(hasTrait(thirdBattle, "silenceImmunity")).toBe(true);
		const fourthBattle = carryBattleEffects(thirdBattle, next);
		expect(hasTrait(fourthBattle, "silenceImmunity")).toBe(false);
		expect(hasTrait(fourthBattle, "stunImmunity")).toBe(true);
	});

	it("preserves effect-specific state and reconciles temporary maximum HP", () => {
		const previousPlayer = createTestCombatState().combat!.player;
		const nextPlayer = {
			...previousPlayer,
			id: "next-player",
			activeEffects: [],
		};
		previousPlayer.activeEffects = [
			createEffect({
				id: "shield",
				type: "shield",
				remainingAmount: 7,
			}),
			createEffect({
				id: "roll",
				type: "modifyRoll",
				roll: "attack",
				mode: "advantage",
				remainingCharges: 2,
			}),
			createEffect({
				id: "maximum-hp",
				type: "modifyStat",
				stat: "maxHpBonus",
				value: 5,
			}),
		];

		const result = carryBattleEffects(previousPlayer, nextPlayer);

		expect(result.activeEffects).toEqual([
			expect.objectContaining({
				id: "shield",
				remainingAmount: 7,
				duration: { unit: "battles", remaining: 2 },
			}),
			expect.objectContaining({
				id: "roll",
				remainingCharges: 2,
				duration: { unit: "battles", remaining: 2 },
			}),
			expect.objectContaining({
				id: "maximum-hp",
				duration: { unit: "battles", remaining: 2 },
			}),
		]);
		expect(result.maxHp).toBe(nextPlayer.maxHp + 5);
		expect(result.currentHp).toBe(nextPlayer.currentHp + 5);
	});
});

function createEffect(
	effect:
		| Pick<Extract<ActiveCombatEffect, { type: "grantTrait" }>, "id" | "type" | "trait">
		| Pick<Extract<ActiveCombatEffect, { type: "shield" }>, "id" | "type" | "remainingAmount">
		| Pick<
				Extract<ActiveCombatEffect, { type: "modifyRoll" }>,
				"id" | "type" | "roll" | "mode" | "remainingCharges"
		  >
		| Pick<
				Extract<ActiveCombatEffect, { type: "modifyStat" }>,
				"id" | "type" | "stat" | "value"
		  >,
): ActiveCombatEffect {
	return {
		...effect,
		sourceCombatantId: "previous-player",
		sourceSide: "player",
		source: {
			type: "skill",
			skillId: "armour",
			sourceName: "Test Effect",
			sourceEffectKey: effect.id,
		},
		duration: { unit: "battles", remaining: 3 },
	} as ActiveCombatEffect;
}
