import { describe, expect, it } from "vitest";
import { createTestCombat } from "../../../test/createTestCombat";
import type { CombatantState } from "../../../schemas";
import { resolveAttackRoll } from "./resolveAttackRoll";
import { applyTemporaryModifierEffect } from "../effects/resolvers/applyTemporaryModifierEffect";
import {
	advanceActiveEffects,
	getActiveEffectIds,
} from "../effects/lifecycle/advanceActiveEffects";

describe("resolveAttackRoll", () => {
	it("suppresses critical hits until a temporary immunity expires", () => {
		const combat = createTestCombat();
		const grant = applyTemporaryModifierEffect({
			combat,
			actorSide: "enemy",
			rngState: { value: 7 },
			source: {
				type: "skill",
				skillId: "armour",
				sourceName: "Test Trait",
				sourceEffectKey: "effect:0",
			},
			effect: {
				type: "grantTrait",
				target: "self",
				trait: "criticalHitImmunity",
				duration: { unit: "turns", value: 1 },
			},
		});
		const defender = grant.value.combat.enemy;
		const input = {
			attacker: combat.player,
			defender,
			attribute: "strength" as const,
			proficient: true,
			rngState: { value: 36 },
		};

		expect(resolveAttackRoll(input).value).toMatchObject({ hit: true, critical: false });
		const expired = advanceActiveEffects(defender, getActiveEffectIds(defender)).combatant;
		expect(resolveAttackRoll({ ...input, defender: expired }).value).toMatchObject({
			hit: true,
			critical: true,
		});
	});

	it.each([
		{ name: "natural twenty", seed: 36, expanded: false, forced: false, expectedHit: true },
		{ name: "expanded range", seed: 0, expanded: true, forced: false, expectedHit: true },
		{
			name: "automatic critical on a natural one",
			seed: 7,
			expanded: false,
			forced: true,
			expectedHit: true,
		},
		{ name: "ordinary miss", seed: 0, expanded: false, forced: false, expectedHit: false },
	])(
		"downgrades criticals without changing hits: $name",
		({ seed, expanded, forced, expectedHit }) => {
			const combat = createTestCombat();
			combat.enemy.combatStats.armourClass = 1000;
			combat.player.combatStats.criticalRangeBonus = expanded ? 19 : 0;
			const attacker = forced
				? withAutomaticAttackModifier(combat.player, "automaticCritical")
				: combat.player;
			const input = {
				rngState: { value: seed },
				attacker,
				defender: combat.enemy,
				attribute: "strength" as const,
				proficient: true,
			};
			const ordinary = resolveAttackRoll(input);
			combat.enemy.combatStats.traits = ["criticalHitImmunity"];
			const protectedRoll = resolveAttackRoll(input);
			expect(protectedRoll.value).toMatchObject({ hit: expectedHit, critical: false });
			expect(protectedRoll.rngState).toEqual(ordinary.rngState);
			expect(protectedRoll.value.consumedEffectIds).toEqual(ordinary.value.consumedEffectIds);
			if (expectedHit) {
				expect(ordinary.value.critical).toBe(true);
			}
		},
	);

	it("keeps a forced miss against an immune defender", () => {
		const combat = createTestCombat();
		combat.enemy.combatStats.traits = ["criticalHitImmunity"];
		const result = resolveAttackRoll({
			rngState: { value: 36 },
			attacker: withAutomaticAttackModifier(combat.player, "automaticFailure"),
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
		});
		expect(result.value).toMatchObject({
			hit: false,
			critical: false,
			consumedEffectIds: ["automatic-modifier"],
		});
	});

	it("always misses on a natural one despite sufficient bonuses", () => {
		const combat = createTestCombat();
		const attacker = {
			...combat.player,
			combatStats: {
				...combat.player.combatStats,
				attackRollBonus: 100,
			},
		};

		const result = resolveAttackRoll({
			rngState: { value: 7 },
			attacker,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
		});

		expect(result.value.roll).toMatchObject({ roll: 1, isNaturalOne: true });
		expect(result.value.hit).toBe(false);
		expect(result.value.critical).toBe(false);
	});

	it("always hits and critically strikes on a natural twenty", () => {
		const combat = createTestCombat();
		const defender = {
			...combat.enemy,
			combatStats: {
				...combat.enemy.combatStats,
				armourClass: 1_000,
			},
		};

		const result = resolveAttackRoll({
			rngState: { value: 36 },
			attacker: combat.player,
			defender,
			attribute: "strength",
			proficient: true,
		});

		expect(result.value.roll).toMatchObject({ roll: 20, isNaturalTwenty: true });
		expect(result.value.hit).toBe(true);
		expect(result.value.critical).toBe(true);
	});

	it("includes attribute, proficiency, and attack bonuses in the total", () => {
		const combat = createTestCombat();
		const attacker = {
			...combat.player,
			level: 5,
			attributes: {
				...combat.player.attributes,
				strength: 18,
			},
			combatStats: {
				...combat.player.combatStats,
				attackRollBonus: 2,
			},
		};

		const result = resolveAttackRoll({
			rngState: { value: 0 },
			attacker,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
		});

		expect(result.value.attributeModifier).toBe(4);
		expect(result.value.proficiencyBonus).toBe(3);
		expect(result.value.attackRollBonus).toBe(2);
		expect(result.value.total).toBe(result.value.roll.roll + 9);
	});

	it("applies an intrinsic attack roll mode to only that attack", () => {
		const combat = createTestCombat();

		const result = resolveAttackRoll({
			rngState: { value: 0 },
			attacker: combat.player,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
			rollMode: "advantage",
		});

		expect(result.value.rollMode).toBe("advantage");
		expect(result.value.rolls).toHaveLength(2);
		expect(combat.player.activeEffects).toEqual([]);
	});

	it("cancels intrinsic advantage with active disadvantage", () => {
		const combat = createTestCombat();
		const attacker: CombatantState = {
			...combat.player,
			activeEffects: [
				{
					id: "test-disadvantage",
					type: "modifyRoll" as const,
					sourceCombatantId: combat.enemy.id,
					sourceSide: "enemy" as const,
					source: {
						type: "skill" as const,
						skillId: "intimidating_shout" as const,
						sourceName: "Intimidating Shout",
						sourceEffectKey: "effect:0",
					},
					duration: { unit: "turns", remaining: 1 },
					roll: "attack" as const,
					mode: "disadvantage" as const,
				},
			],
		};

		const result = resolveAttackRoll({
			rngState: { value: 0 },
			attacker,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
			rollMode: "advantage",
		});

		expect(result.value.rollMode).toBe("normal");
		expect(result.value.rolls).toHaveLength(1);
	});

	it("forces a charged automatic miss even on a natural twenty", () => {
		const combat = createTestCombat();
		const attacker = withAutomaticAttackModifier(combat.player, "automaticFailure");

		const result = resolveAttackRoll({
			rngState: { value: 36 },
			attacker,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
		});

		expect(result.value.roll.isNaturalTwenty).toBe(true);
		expect(result.value).toMatchObject({
			hit: false,
			critical: false,
			automaticOutcome: "miss",
			consumedEffectIds: ["automatic-modifier"],
		});
	});

	it("forces a charged automatic critical even on a natural one", () => {
		const combat = createTestCombat();
		const attacker = withAutomaticAttackModifier(combat.player, "automaticCritical");

		const result = resolveAttackRoll({
			rngState: { value: 7 },
			attacker,
			defender: combat.enemy,
			attribute: "strength",
			proficient: true,
		});

		expect(result.value.roll.isNaturalOne).toBe(true);
		expect(result.value).toMatchObject({
			hit: true,
			critical: true,
			automaticOutcome: "critical",
			consumedEffectIds: ["automatic-modifier"],
		});
	});
});

function withAutomaticAttackModifier(
	combatant: CombatantState,
	mode: "automaticFailure" | "automaticCritical",
): CombatantState {
	return {
		...combatant,
		activeEffects: [
			{
				id: "automatic-modifier",
				type: "modifyRoll" as const,
				sourceCombatantId: combatant.id,
				sourceSide: combatant.side,
				source: {
					type: "skill" as const,
					skillId: "intimidating_shout" as const,
					sourceName: "Automatic Modifier",
					sourceEffectKey: "effect:0",
				},
				duration: { unit: "turns", remaining: 4 },
				remainingCharges: 1,
				roll: "attack" as const,
				mode,
			},
		],
	};
}
