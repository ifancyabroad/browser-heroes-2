import { FEATS_BY_ID, type AttackRider } from "@app/content";
import { afterEach, describe, expect, it } from "vitest";

import { createTestCombat } from "../../../test/createTestCombat";
import { resolveWeaponAttack } from "./resolveWeaponAttack";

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

describe("resolveWeaponAttack", () => {
	it.each([
		{ side: "player", timing: "onHit", skill: false, mainHandMisses: false },
		{ side: "player", timing: "onCrit", skill: false, mainHandMisses: false },
		{ side: "enemy", timing: "onHit", skill: false, mainHandMisses: false },
		{ side: "enemy", timing: "onCrit", skill: false, mainHandMisses: false },
		{ side: "player", timing: "onHit", skill: true, mainHandMisses: false },
		{ side: "player", timing: "onCrit", skill: true, mainHandMisses: false },
		{ side: "enemy", timing: "onHit", skill: true, mainHandMisses: false },
		{ side: "enemy", timing: "onCrit", skill: true, mainHandMisses: false },
		{ side: "player", timing: "onHit", skill: false, mainHandMisses: true },
		{ side: "enemy", timing: "onHit", skill: false, mainHandMisses: true },
		{ side: "player", timing: "onHit", skill: true, mainHandMisses: true },
		{ side: "enemy", timing: "onHit", skill: true, mainHandMisses: true },
	] as const)(
		"restricts $timing feat riders to the main hand for $side with skill=$skill and mainHandMisses=$mainHandMisses",
		({ side, timing, skill, mainHandMisses }) => {
			FEATS_BY_ID.berserker.attackRiders = [
				{
					timing,
					effects: [
						{
							type: "damage",
							target: "enemy",
							damageType: "fire",
							damageClass: "magical",
							dice: "1d4",
						},
					],
				},
			];
			const combat = createTestCombat();
			const actor = combat[side];
			const target = combat[side === "player" ? "enemy" : "player"];
			target.currentHp = target.maxHp = 10000;
			actor.featIds = ["berserker"];
			actor.combatStats.attackRollBonus = 100;
			actor.basicAttack.attackRiders = [];
			actor.offHandBasicAttack = structuredClone(actor.basicAttack);
			actor.activeEffects = [
				{
					id: "forced-roll",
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
					mode: mainHandMisses ? "automaticFailure" : "automaticCritical",
					...(mainHandMisses ? { remainingCharges: 1 } : {}),
				},
			];
			const result = resolveWeaponAttack({
				combat,
				actorSide: side,
				rngState: { value: 7 },
				...(skill
					? {
							skill: {
								effect: {
									type: "weaponAttack" as const,
									target: "enemy" as const,
									multiplier: 1,
									attackRiders: [],
								},
								effectIndex: 0,
								skillId: "shadow_strike" as const,
								skillName: "Shadow Strike",
							},
						}
					: {}),
			});
			const damage = result.value.outcomes.filter((outcome) => outcome.type === "damage");
			expect(damage.filter((outcome) => outcome.damageType === "fire")).toHaveLength(
				mainHandMisses ? 0 : 1,
			);
			expect(damage.filter((outcome) => outcome.damageType !== "fire")).toHaveLength(
				mainHandMisses ? 1 : 2,
			);
		},
	);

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
				},
			];
			actor.basicAttack.damage.dice = "1d4";
			actor.basicAttack.attackRiders = riders;
			actor.offHandBasicAttack = structuredClone(actor.basicAttack);
			const input = { combat, actorSide: side, rngState: { value: 7 } };

			const result = resolveWeaponAttack(input);

			const damage = result.value.outcomes.filter((outcome) => outcome.type === "damage");
			expect(damage).toHaveLength(2);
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
		},
	);
});
