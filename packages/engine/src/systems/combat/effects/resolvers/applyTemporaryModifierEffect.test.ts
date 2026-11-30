import { describe, expect, it } from "vitest";
import {
	modifyRollEffectSchema,
	effectSchema,
	grantTraitEffectSchema,
	savingThrowEffectSchema,
	type SavingThrowEffect,
} from "@app/content";
import { createTestCombatState } from "../../../../test/createTestRunState";
import { applyTemporaryModifierEffect } from "./applyTemporaryModifierEffect";
import { resolveOutcomeEffect } from "./resolveOutcomeEffect";
import { createTestCombat } from "../../../../test/createTestCombat";
import { hasTrait } from "../../combatants/hasTrait";
import { advanceActiveEffects, getActiveEffectIds } from "../lifecycle/advanceActiveEffects";
import { formatActionOutcome } from "../../logs/formatActionLog";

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
	it("validates trait grants and allows them behind saving throws", () => {
		const effect = {
			type: "grantTrait",
			target: "self",
			trait: "stunImmunity",
			duration: { unit: "battles", value: 2 },
		};
		expect(grantTraitEffectSchema.safeParse(effect).success).toBe(true);
		expect(grantTraitEffectSchema.safeParse({ ...effect, trait: "unknown" }).success).toBe(
			false,
		);
		expect(
			grantTraitEffectSchema.safeParse({ ...effect, duration: { unit: "turns", value: 0 } })
				.success,
		).toBe(false);
		expect(
			effectSchema.safeParse({
				...createEffect(8),
				effects: [{ effect, onSuccess: "noEffect" }],
			}).success,
		).toBe(true);
		expect(
			effectSchema.safeParse({
				...createEffect(8),
				effects: [{ effect, onSuccess: "halfDamage" }],
			}).success,
		).toBe(false);
	});

	it.each(["criticalHitImmunity", "stunImmunity", "silenceImmunity"] as const)(
		"grants %s temporarily on either side and target",
		(trait) => {
			for (const actorSide of ["player", "enemy"] as const) {
				for (const target of ["self", "enemy"] as const) {
					const combat = createTestCombat();
					const targetSide =
						target === "self" ? actorSide : actorSide === "player" ? "enemy" : "player";
					const before = structuredClone(combat);
					const rngState = { value: 7 };
					const result = resolveOutcomeEffect({
						combat,
						actorSide,
						source,
						rngState,
						effect: {
							type: "grantTrait",
							target,
							trait,
							duration: { unit: "turns", value: 2 },
						},
					});

					expect(combat).toEqual(before);
					expect(hasTrait(result.value.combat[targetSide], trait)).toBe(true);
					expect(
						hasTrait(
							result.value.combat[targetSide === "player" ? "enemy" : "player"],
							trait,
						),
					).toBe(false);
					expect(result.value.combat[targetSide].combatStats.traits).toEqual([]);
					expect(result.value.combat[targetSide].activeEffects).toContainEqual(
						expect.objectContaining({
							type: "grantTrait",
							trait,
							duration: { unit: "turns", remaining: 2 },
							source,
						}),
					);
					expect(result.rngState).toEqual(rngState);
				}
			}
		},
	);

	it("refreshes a trait grant from the same source instead of duplicating it", () => {
		const effect = {
			type: "grantTrait" as const,
			target: "self" as const,
			trait: "stunImmunity" as const,
			duration: { unit: "turns" as const, value: 2 },
		};
		const input = {
			combat: createTestCombat(),
			actorSide: "player" as const,
			source,
			effect,
			rngState: { value: 7 },
		};
		const first = applyTemporaryModifierEffect(input);
		const refreshed = applyTemporaryModifierEffect({
			...input,
			combat: first.value.combat,
			effect: { ...effect, duration: { unit: "turns", value: 5 } },
		});

		expect(first.value.outcomes[0]).toMatchObject({ type: "modifier", refreshed: false });
		expect(refreshed.value.combat.player.activeEffects).toHaveLength(1);
		expect(refreshed.value.combat.player.activeEffects[0].duration).toEqual({
			unit: "turns",
			remaining: 5,
		});
		expect(formatActionOutcome(first.value.outcomes[0]).message).toBe(
			"Test player gains stun immunity for 2 turns.",
		);
		expect(formatActionOutcome(refreshed.value.outcomes[0]).message).toBe(
			"Test player's stun immunity is refreshed for 5 turns.",
		);
	});

	it.each([false, true])(
		"keeps overlapping trait grants independent with passive source=%s",
		(passive) => {
			const combat = createTestCombat();
			combat.player.combatStats.traits = passive ? ["stunImmunity"] : [];
			const effect = {
				type: "grantTrait" as const,
				target: "self" as const,
				trait: "stunImmunity" as const,
				duration: { unit: "turns" as const, value: 1 },
			};
			const input = {
				combat,
				actorSide: "player" as const,
				source,
				effect,
				rngState: { value: 7 },
			};
			const first = applyTemporaryModifierEffect(input);
			const second = applyTemporaryModifierEffect({
				...input,
				combat: first.value.combat,
				source: { ...source, sourceEffectKey: "effect:1" },
				effect: { ...effect, duration: { unit: "turns", value: 2 } },
			});
			const player = second.value.combat.player;
			expect(player.activeEffects).toHaveLength(2);
			const unchanged = advanceActiveEffects(player, new Set()).combatant;
			expect(unchanged.activeEffects).toEqual(player.activeEffects);

			const afterFirst = advanceActiveEffects(player, getActiveEffectIds(player)).combatant;
			expect(afterFirst.activeEffects).toHaveLength(1);
			expect(hasTrait(afterFirst, "stunImmunity")).toBe(true);
			const afterSecond = advanceActiveEffects(
				afterFirst,
				getActiveEffectIds(afterFirst),
			).combatant;
			expect(afterSecond.activeEffects).toEqual([]);
			expect(hasTrait(afterSecond, "stunImmunity")).toBe(passive);
		},
	);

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
