import { FEATS_BY_ID, type AttackRider } from "@app/content";
import { afterEach, describe, expect, it } from "vitest";

import { createTestCombat } from "../../../../test/createTestCombat";
import { resolveAttackEffect } from "./resolveAttackEffect";

const originalRiders = FEATS_BY_ID.berserker.attackRiders;
const riders: AttackRider[] = [
	{
		timing: "onHit",
		effects: [
			{ type: "shield", target: "self", amount: 3, duration: { unit: "turns", value: 2 } },
		],
	},
	{
		timing: "onCrit",
		effects: [
			{ type: "shield", target: "self", amount: 7, duration: { unit: "turns", value: 2 } },
		],
	},
];

afterEach(() => {
	FEATS_BY_ID.berserker.attackRiders = originalRiders;
});

describe("resolveAttackEffect", () => {
	it.each([
		{ side: "player", immune: false },
		{ side: "player", immune: true },
		{ side: "enemy", immune: false },
		{ side: "enemy", immune: true },
	] as const)(
		"resolves critical dice and on-hit/on-critical riders for $side with immunity=$immune",
		({ side, immune }) => {
			FEATS_BY_ID.berserker.attackRiders = [riders[1]];
			const combat = createTestCombat();
			const actor = combat[side];
			const target = combat[side === "player" ? "enemy" : "player"];
			target.combatStats.traits = immune ? ["criticalHitImmunity"] : [];
			actor.featIds = ["berserker"];
			actor.combatStats.criticalDiceMultiplierBonus = 3;
			actor.activeEffects = [
				{
					id: "forced-crit",
					type: "modifyRoll",
					sourceCombatantId: actor.id,
					sourceSide: side,
					source: {
						type: "skill",
						skillId: "acquire_target",
						sourceName: "Acquire Target",
						sourceEffectKey: "effect:0",
					},
					duration: { unit: "turns", remaining: 2 },
					roll: "attack",
					mode: "automaticCritical",
					remainingCharges: 1,
				},
			];

			const input = { combat, actorSide: side, rngState: { value: 7 } };

			const result = resolveAttackEffect({
				...input,
				effect: {
					type: "attack",
					target: "enemy",
					attribute: "strength",
					proficient: true,
					damage: [
						{
							type: "damage",
							target: "enemy",
							dice: "1d4",
							damageType: "crushing",
							damageClass: "physical",
						},
					],
					attackRiders: riders,
				},
				source: {
					type: "skill",
					skillId: "head_shot",
					sourceName: "Head Shot",
					sourceEffectKey: "effect:0",
				},
			});

			const damage = result.value.outcomes.filter((outcome) => outcome.type === "damage");
			expect(damage).toHaveLength(1);
			for (const outcome of damage) {
				expect(outcome.critical).toBe(!immune);
				expect(outcome.hpDamage).toBeGreaterThanOrEqual(immune ? 1 : 5);
				expect(outcome.hpDamage).toBeLessThanOrEqual(immune ? 4 : 20);
			}
			const shields = result.value.combat[side].activeEffects.filter(
				(effect) => effect.type === "shield",
			);
			expect(shields.some((effect) => effect.remainingAmount === 3)).toBe(true);
			expect(shields.some((effect) => effect.remainingAmount === 7)).toBe(!immune);
			expect(
				result.value.combat[side].activeEffects.some(
					(effect) => effect.id === "forced-crit",
				),
			).toBe(false);
		},
	);
});
