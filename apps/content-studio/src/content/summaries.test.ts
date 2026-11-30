import type { AttackRider, PassiveModifier } from "@app/content";
import { describe, expect, it } from "vitest";
import { modifierSummary, riderSummary } from "./summaries";

describe("content summaries", () => {
	it("summarizes both healing forms without mixing their amount fields", () => {
		const riders: AttackRider[] = [
			{
				timing: "onHit",
				effects: [
					{ type: "heal", target: "self", dice: "1d8", attribute: "wisdom" },
					{ type: "heal", target: "self", percent: 0.25 },
				],
			},
		];
		expect(riderSummary(riders)).toBe("Hit: heal 1d8 + WIS + heal 25% max HP");
	});

	it("formats modifiers without exposing schema names", () => {
		const modifiers: PassiveModifier[] = [
			{ type: "modifyStat", stat: "saveDcBonus", value: 3 },
			{
				type: "modifyDamage",
				damageClass: "magical",
				operation: "multiply",
				value: 1.5,
			},
		];
		expect(modifierSummary(modifiers)).toBe("+3 focus · +50% magical damage");
		expect(modifierSummary(modifiers)).not.toMatch(/modify[A-Z]/);
	});

	it("formats rider timing, effects, saves, and durations", () => {
		const riders: AttackRider[] = [
			{
				timing: "onHit",
				effects: [
					{
						type: "savingThrow",
						target: "enemy",
						check: {
							attribute: "constitution",
							dc: { base: 12, includeProficiency: false, bonus: 0 },
						},
						effects: [
							{
								onSuccess: "noEffect",
								effect: {
									type: "damageOverTime",
									target: "enemy",
									damageType: "poison",
									damageClass: "other",
									dice: "1d4",
									duration: { unit: "turns", value: 2 },
								},
							},
						],
					},
				],
			},
		];
		expect(riderSummary(riders)).toBe("Hit: 1d4 poison/turn · 2 turns · CONSTITUTION save");
		expect(riderSummary(riders)).not.toContain("damageOverTime");
	});
});
