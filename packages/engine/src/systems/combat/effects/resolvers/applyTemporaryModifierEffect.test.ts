import { describe, expect, it } from "vitest";
import {
	modifyRollEffectSchema,
	savingThrowEffectSchema,
	type SavingThrowEffect,
} from "@app/content";
import { createTestCombatState } from "../../../../test/createTestRunState";
import { applyTemporaryModifierEffect } from "./applyTemporaryModifierEffect";
import { resolveOutcomeEffect } from "./resolveOutcomeEffect";

const source = {
	type: "skill",
	skillId: "intimidating_shout",
	sourceName: "Intimidating Shout",
	sourceEffectKey: "effect:0",
} as const;

function createEffect(base: number): SavingThrowEffect {
	return {
		type: "savingThrow",
		target: "enemy",
		check: { attribute: "wisdom", dc: { base, includeProficiency: false, bonus: 0 } },
		effects: [
			{
				effect: {
					type: "modifyRoll",
					target: "enemy",
					roll: "attack",
					mode: "disadvantage",
					duration: { unit: "turns", value: 3 },
				},
				onSuccess: "noEffect",
			},
		],
	};
}

describe("temporary modifiers", () => {
	it("rejects half-damage outcomes for non-damage saving throws", () => {
		expect(
			savingThrowEffectSchema.safeParse({
				...createEffect(8),
				effects: [{ effect: createEffect(8).effects[0].effect, onSuccess: "halfDamage" }],
			}).success,
		).toBe(false);
	});

	it("allows automatic outcomes only for compatible roll types", () => {
		const effect = {
			type: "modifyRoll",
			target: "enemy",
			roll: "attack",
			mode: "automaticFailure",
			duration: { unit: "turns", value: 3 },
		};
		expect(modifyRollEffectSchema.safeParse(effect).success).toBe(true);
		expect(
			modifyRollEffectSchema.safeParse({
				...effect,
				roll: "savingThrow",
				mode: "automaticCritical",
			}).success,
		).toBe(false);
	});

	it("accepts positive battle durations and rejects malformed durations", () => {
		const effect = {
			type: "modifyRoll",
			target: "enemy",
			roll: "attack",
			mode: "disadvantage",
		};
		expect(
			modifyRollEffectSchema.safeParse({ ...effect, duration: { unit: "battles", value: 2 } })
				.success,
		).toBe(true);
		expect(
			modifyRollEffectSchema.safeParse({ ...effect, duration: { unit: "battles", value: 0 } })
				.success,
		).toBe(false);
		expect(modifyRollEffectSchema.safeParse({ ...effect, durationTurns: 2 }).success).toBe(
			false,
		);
	});

	it("stores roll modifier charges on the active effect", () => {
		const combat = structuredClone(createTestCombatState().combat!);
		const result = applyTemporaryModifierEffect({
			combat,
			actorSide: "player",
			effect: {
				type: "modifyRoll",
				target: "self",
				roll: "attack",
				mode: "automaticCritical",
				charges: 1,
				duration: { unit: "turns", value: 3 },
			},
			source,
			rngState: { value: 0 },
		});
		expect(result.value.combat.player.activeEffects).toContainEqual(
			expect.objectContaining({
				type: "modifyRoll",
				mode: "automaticCritical",
				remainingCharges: 1,
			}),
		);
	});

	it.each([
		[1, true],
		[1000, false],
	] as const)("gates hostile modifiers with a DC %s saving throw", (base, success) => {
		const combat = structuredClone(createTestCombatState().combat!);
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "player",
			effect: createEffect(base),
			source,
			rngState: { value: 0 },
		});
		expect(result.value.outcomes[0].type).toBe(success ? "resisted" : "modifier");
		expect(result.value.combat.enemy.activeEffects.length).toBe(
			combat.enemy.activeEffects.length + (success ? 0 : 1),
		);
	});
});
