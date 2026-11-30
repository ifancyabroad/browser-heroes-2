import { describe, expect, it } from "vitest";
import { createTestCombat } from "../../../../test/createTestCombat";
import { formatActionOutcome } from "../../logs/formatActionLog";
import { resolveOutcomeEffect } from "./resolveOutcomeEffect";
import { hasActiveStatus } from "../statuses/hasActiveStatus";
import { applyStatusEffect } from "./applyStatusEffect";
import { applyTemporaryModifierEffect } from "./applyTemporaryModifierEffect";
import { advanceActiveEffects, getActiveEffectIds } from "../lifecycle/advanceActiveEffects";

const skillSource = {
	type: "skill",
	skillId: "armour",
	sourceName: "Test status",
	sourceEffectKey: "effect:0",
} as const;
describe("shared status application", () => {
	it.each([
		["stunned", "stunImmunity"],
		["silenced", "silenceImmunity"],
	] as const)("prevents %s until its temporary immunity expires", (statusId, trait) => {
		const combat = createTestCombat();
		const protectedCombat = applyTemporaryModifierEffect({
			combat,
			actorSide: "player",
			source: skillSource,
			rngState: { value: 7 },
			effect: {
				type: "grantTrait",
				target: "enemy",
				trait,
				duration: { unit: "turns", value: 1 },
			},
		}).value.combat;
		const input = {
			combat: protectedCombat,
			actorSide: "player" as const,
			source: skillSource,
			rngState: { value: 7 },
			effect: {
				type: "applyStatus" as const,
				target: "enemy" as const,
				statusId,
				duration: { unit: "turns" as const, value: 2 },
			},
		};

		const blocked = applyStatusEffect(input);
		expect(hasActiveStatus(blocked.value.combat.enemy, statusId)).toBe(false);
		const enemy = advanceActiveEffects(
			protectedCombat.enemy,
			getActiveEffectIds(protectedCombat.enemy),
		).combatant;
		const allowed = applyStatusEffect({ ...input, combat: { ...protectedCombat, enemy } });
		expect(hasActiveStatus(allowed.value.combat.enemy, statusId)).toBe(true);
	});

	it.each([
		["stunned", "stunImmunity"],
		["silenced", "silenceImmunity"],
	] as const)("prevents %s on either combatant and target", (statusId, trait) => {
		for (const actorSide of ["player", "enemy"] as const) {
			for (const target of ["self", "enemy"] as const) {
				const combat = createTestCombat();
				const targetSide =
					target === "self" ? actorSide : actorSide === "player" ? "enemy" : "player";
				combat[targetSide].combatStats.traits = [trait];
				const before = structuredClone(combat);
				const rngState = { value: 7 };

				const result = applyStatusEffect({
					combat,
					actorSide,
					source: skillSource,
					rngState,
					effect: {
						type: "applyStatus",
						target,
						statusId,
						duration: { unit: "turns", value: 2 },
					},
				});

				expect(result.value.combat).toEqual(before);
				expect(combat).toEqual(before);
				expect(result.rngState).toEqual(rngState);
				expect(result.value.outcomes).toEqual([
					{
						type: "immune",
						targetName: combat[targetSide].name,
						statusId,
					},
				]);
				expect(formatActionOutcome(result.value.outcomes[0])).toEqual({
					message: `${combat[targetSide].name} is immune to ${statusId === "stunned" ? "stun" : "silence"}.`,
					eventType: "effect_resisted",
				});
			}
		}
	});

	it.each([
		["stunned", "silenceImmunity"],
		["silenced", "stunImmunity"],
		["haste", "stunImmunity"],
		["invisible", "silenceImmunity"],
	] as const)("allows %s when the target only has %s", (statusId, trait) => {
		const combat = createTestCombat();
		combat.enemy.combatStats.traits = [trait];

		const result = applyStatusEffect({
			combat,
			actorSide: "player",
			source: skillSource,
			rngState: { value: 7 },
			effect: {
				type: "applyStatus",
				target: "enemy",
				statusId,
				duration: { unit: "turns", value: 2 },
			},
		});

		expect(hasActiveStatus(result.value.combat.enemy, statusId)).toBe(true);
	});

	it.each([
		["stunned", "stunImmunity"],
		["silenced", "silenceImmunity"],
	] as const)(
		"does not remove or refresh existing %s after immunity is granted",
		(statusId, trait) => {
			const effect = {
				type: "applyStatus" as const,
				target: "enemy" as const,
				statusId,
				duration: { unit: "turns" as const, value: 2 },
			};
			const first = applyStatusEffect({
				combat: createTestCombat(),
				actorSide: "player",
				source: skillSource,
				rngState: { value: 7 },
				effect,
			});
			const combat = first.value.combat;
			combat.enemy.combatStats.traits = [trait];
			const before = structuredClone(combat);

			const result = applyStatusEffect({
				combat,
				actorSide: "player",
				source: skillSource,
				rngState: first.rngState,
				effect: { ...effect, duration: { unit: "turns", value: 5 } },
			});

			expect(result.value.combat).toEqual(before);
			expect(hasActiveStatus(result.value.combat.enemy, statusId)).toBe(true);
			expect(result.value.outcomes[0].type).toBe("immune");
		},
	);

	it("applies Haste to an enemy acting on itself", () => {
		const combat = createTestCombat();
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "enemy",
			source: skillSource,
			rngState: { value: 0 },
			effect: {
				type: "applyStatus",
				target: "self",
				statusId: "haste",
				duration: { unit: "turns", value: 2 },
			},
		});
		expect(hasActiveStatus(result.value.combat.enemy, "haste")).toBe(true);
		expect(hasActiveStatus(result.value.combat.player, "haste")).toBe(false);
	});

	it.each([
		["stunned", "stunned"],
		["silenced", "silenced"],
		["haste", "hastened"],
	] as const)("resists %s using the correct wording", (statusId, adjective) => {
		const combat = createTestCombat();
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "player",
			source: skillSource,
			rngState: { value: 0 },
			effect: {
				type: "savingThrow",
				target: "enemy",
				check: {
					attribute: "wisdom",
					dc: { base: 0, includeProficiency: false, bonus: 0 },
				},
				effects: [
					{
						effect: {
							type: "applyStatus",
							target: "enemy",
							statusId,
							duration: { unit: "turns", value: 2 },
						},
						onSuccess: "noEffect",
					},
				],
			},
		});
		expect(result.value.combat.enemy.activeEffects).toEqual([]);
		expect(result.value.outcomes).toEqual([
			{ type: "resisted", targetName: combat.enemy.name, subject: `being ${adjective}` },
		]);
		expect(formatActionOutcome(result.value.outcomes[0])).toEqual({
			message: `${combat.enemy.name} resists being ${adjective}.`,
			eventType: "effect_resisted",
		});
	});

	it.each([
		["stunned", "stunned", "Stun"],
		["silenced", "silenced", "Silence"],
		["haste", "hastened", "Haste"],
	] as const)(
		"applies and refreshes %s after a failed saving throw",
		(statusId, adjective, name) => {
			const combat = createTestCombat();
			const effect = {
				type: "savingThrow" as const,
				target: "enemy" as const,
				check: {
					attribute: "wisdom" as const,
					dc: { base: 1000, includeProficiency: false, bonus: 0 },
				},
				effects: [
					{
						effect: {
							type: "applyStatus" as const,
							target: "enemy" as const,
							statusId,
							duration: { unit: "turns" as const, value: 2 },
						},
						onSuccess: "noEffect" as const,
					},
				],
			};
			const first = resolveOutcomeEffect({
				combat,
				actorSide: "player",
				source: skillSource,
				effect,
				rngState: { value: 0 },
			});
			expect(hasActiveStatus(first.value.combat.enemy, statusId)).toBe(true);
			expect(formatActionOutcome(first.value.outcomes[0]).message).toBe(
				`Test enemy is ${adjective} for 2 turns.`,
			);
			const second = resolveOutcomeEffect({
				combat: first.value.combat,
				actorSide: "player",
				source: skillSource,
				effect,
				rngState: first.rngState,
			});
			expect(second.value.combat.enemy.activeEffects).toHaveLength(1);
			expect(formatActionOutcome(second.value.outcomes[0]).message).toBe(
				`${name} on Test enemy is refreshed for 2 turns.`,
			);
		},
	);
});
