import { describe, expect, it } from "vitest";
import { createTestCombat } from "../../../../test/createTestCombat";
import { formatActionOutcome } from "../../logs/formatActionLog";
import { resolveOutcomeEffect } from "./resolveOutcomeEffect";
import { hasActiveStatus } from "../statuses/hasActiveStatus";

const skillSource = {
	type: "skill",
	skillId: "armour",
	sourceName: "Test status",
	sourceEffectKey: "effect:0",
} as const;
describe("shared status application", () => {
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
