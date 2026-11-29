import { describe, expect, it } from "vitest";
import { attackEffectSchema, savingThrowEffectSchema } from "@app/content";
import {
	formatActiveEffectDetail,
	formatModifier,
	formatEffect,
	formatSavingThrow,
	formatSavingThrowModifier,
	getActiveEffectTone,
} from "./effects";

const activeEffectBase = {
	id: "effect",
	sourceCombatantId: "player",
	sourceSide: "player",
	source: {
		type: "skill",
		skillId: "focus_energy",
		sourceName: "Focus Energy",
		sourceEffectKey: "effect:0",
	},
	duration: { unit: "turns", remaining: 3 },
} as const;
describe("effect presentation", () => {
	it("describes percentage healing without a dice roll or attribute bonus", () => {
		const effect = { type: "heal", target: "self", percent: 0.25 } as const;
		expect(formatEffect(effect)).toBe("Heal for 25% of maximum health.");
	});

	it("retains dice and attribute details in healing descriptions", () => {
		const effect = { type: "heal", target: "self", dice: "1d8", attribute: "wisdom" } as const;
		expect(formatEffect(effect)).toBe("Heal for 1d8 + WIS.");
	});

	it.each([
		["stunned", "Stunned", "negative"],
		["silenced", "Silenced", "negative"],
		["haste", "Always act first", "positive"],
	] as const)("describes %s with the appropriate tone", (statusId, detail, tone) => {
		const effect = { ...activeEffectBase, type: "status" as const, statusId };
		expect(formatActiveEffectDetail(effect)).toBe(detail);
		expect(getActiveEffectTone(effect)).toBe(tone);
	});

	it("formats Haste application for both skills and attack riders", () => {
		const effect = {
			type: "applyStatus" as const,
			statusId: "haste" as const,
			target: "self" as const,
			duration: { unit: "turns" as const, value: 2 },
		};
		expect(formatEffect(effect)).toBe("Hasten yourself for 2 turns.");
	});

	it.each([
		["armourClass", "Armour Class"],
		["initiative", "Initiative"],
		["attackRollBonus", "Attack Roll"],
		["criticalRangeBonus", "Critical Range"],
		["criticalDiceMultiplierBonus", "Critical Dice"],
		["maxHpBonus", "Maximum HP"],
	] as const)("uses the same full %s label in modifiers and active effects", (stat, label) => {
		const modifier = { type: "modifyStat", stat, value: 2 } as const;
		expect(formatModifier(modifier)).toBe(`+2 ${label}`);
		expect(formatActiveEffectDetail({ ...activeEffectBase, ...modifier })).toBe(`+2 ${label}`);
		const effect = {
			...modifier,
			target: "self",
			duration: { unit: "turns", value: 3 },
		} as const;
		expect(formatEffect(effect)).toBe(`Increase your ${label} by 2 for 3 turns.`);
	});

	it.each([
		["attack", "automaticSuccess", undefined, "Automatic hits"],
		["attack", "automaticFailure", undefined, "Automatic misses"],
		["attack", "automaticCritical", undefined, "Automatic critical hits"],
		["attack", "advantage", undefined, "Advantage on attack rolls"],
		["savingThrow", "automaticSuccess", "wisdom", "WIS saves automatically succeed"],
		["savingThrow", "automaticFailure", "dexterity", "DEX saves automatically fail"],
		["savingThrow", "automaticSuccess", undefined, "Saves automatically succeed"],
		["savingThrow", "automaticFailure", undefined, "Saves automatically fail"],
		["savingThrow", "disadvantage", "wisdom", "Disadvantage on WIS saves"],
	] as const)("formats active %s %s concisely", (roll, mode, attribute, expected) => {
		expect(
			formatActiveEffectDetail({
				...activeEffectBase,
				type: "modifyRoll",
				roll,
				mode,
				attribute,
			}),
		).toBe(expected);
	});

	it("describes active affinities as states while skill and item descriptions retain actions", () => {
		const modifier = {
			type: "modifyDamageAffinity",
			damageType: "fire",
			affinity: "resistance",
			operation: "add",
		} as const;
		expect(formatActiveEffectDetail({ ...activeEffectBase, ...modifier })).toBe(
			"Fire resistance",
		);
		expect(
			formatActiveEffectDetail({ ...activeEffectBase, ...modifier, operation: "remove" }),
		).toBe("Fire resistance removed");
		expect(formatModifier(modifier)).toBe("Gain fire resistance");
		expect(
			formatEffect({
				...modifier,
				target: "self",
				duration: { unit: "turns", value: 3 },
			}),
		).toBe("Grant fire resistance to yourself for 3 turns.");
	});

	it("uses sentence case for damage descriptions without adding recurring damage classes", () => {
		expect(
			formatActiveEffectDetail({
				...activeEffectBase,
				type: "modifyDamage",
				operation: "add",
				value: 2,
				damageType: "fire",
				damageClass: "magical",
				attackRange: "ranged",
			}),
		).toBe("+2 magical ranged fire damage");
		expect(
			formatActiveEffectDetail({
				...activeEffectBase,
				type: "modifyDamageTaken",
				operation: "add",
				value: -2,
			}),
		).toBe("-2 all damage taken");
		expect(
			formatActiveEffectDetail({
				...activeEffectBase,
				type: "damageOverTime",
				dice: "1d4",
				damageType: "fire",
				damageClass: "magical",
			}),
		).toBe("1d4 fire damage per turn");
	});

	it("formats Initiative through the existing stat labels", () => {
		expect(formatModifier({ type: "modifyStat", stat: "initiative", value: 2 })).toBe(
			"+2 Initiative",
		);
		expect(
			formatEffect({
				type: "modifyStat",
				target: "self",
				stat: "initiative",
				value: 3,
				duration: { unit: "turns", value: 2 },
			}),
		).toBe("Increase your Initiative by 3 for 2 turns.");
	});

	it("distinguishes typed amplification from added rider damage", () => {
		expect(
			formatModifier({
				type: "modifyDamage",
				damageType: "fire",
				damageClass: "magical",
				operation: "add",
				value: 2,
			}),
		).toBe("+2 to magical fire damage dealt");
		expect(
			formatEffect({
				type: "damage",
				target: "enemy",
				damageType: "fire",
				damageClass: "magical",
				dice: "1d4",
			}),
		).toBe("Deal 1d4 fire damage.");
	});

	it("keeps saving throws concise while identifying both relevant attributes", () => {
		const save = {
			attribute: "dexterity" as const,
			dc: {
				base: 11,
				attribute: "constitution" as const,
				includeProficiency: true,
				bonus: 3,
			},
		};
		expect(formatSavingThrow(save)).toBe("DEX save");
		expect(formatSavingThrowModifier(save)).toBe("Uses your CON modifier.");
		expect(
			formatEffect({
				type: "damage",
				target: "enemy",
				damageType: "fire",
				damageClass: "magical",
				dice: "10d6",
			}),
		).toBe("Deal 10d6 fire damage.");
	});

	it("describes half damage without repeating damage rolls or implying other effects exist", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "dexterity", dc: { base: 15, includeProficiency: false } },
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						dice: "2d6",
						damageType: "fire",
						damageClass: "magical",
					},
					onSuccess: "halfDamage",
				},
			],
		});
		expect(formatEffect(effect)).toBe(
			"Deal 2d6 fire damage. DEX save: half damage. Base DC 15.",
		);
	});

	it("identifies which damage is halved when other consequences are prevented", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "constitution", dc: { base: 15, includeProficiency: false } },
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						dice: "2d6",
						damageType: "fire",
						damageClass: "magical",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "silenced",
						duration: { unit: "turns", value: 2 },
					},
				},
			],
		});
		expect(formatEffect(effect)).toBe(
			"Failed CON save: deal 2d6 fire damage. Silence the enemy for 2 turns. Successful save: Half fire damage; other effects are prevented. Base DC 15.",
		);
	});

	it("describes an attribute-free saving throw as a base DC", () => {
		const save = {
			attribute: "constitution" as const,
			dc: {
				base: 15,
				includeProficiency: false,
				bonus: 0,
			},
		};
		expect(formatSavingThrowModifier(save)).toBe("Base DC 15.");
	});

	it("leads negated effects with the failed save", () => {
		expect(
			formatEffect({
				type: "savingThrow",
				target: "enemy",
				check: {
					attribute: "constitution",
					dc: {
						base: 8,
						attribute: "dexterity",
						includeProficiency: true,
						bonus: 0,
					},
				},
				effects: [
					{
						effect: {
							type: "applyStatus",
							target: "enemy",
							statusId: "stunned",
							duration: { unit: "turns", value: 1 },
						},
						onSuccess: "noEffect",
					},
				],
			}),
		).toBe("Failed CON save: stun the enemy for 1 turn. Uses your DEX modifier.");
	});

	it("describes universal damage and round healing multipliers clearly", () => {
		expect(formatModifier({ type: "modifyDamage", operation: "add", value: 1 })).toBe(
			"+1 to all damage dealt",
		);
		expect(formatModifier({ type: "modifyHealing", multiplier: 1.4 })).toBe("+40% healing");
	});

	it("describes charged automatic roll outcomes", () => {
		expect(
			formatEffect({
				type: "modifyRoll",
				target: "enemy",
				roll: "savingThrow",
				attribute: "wisdom",
				mode: "automaticFailure",
				charges: 2,
				duration: { unit: "turns", value: 4 },
			}),
		).toBe("The enemy's next 2 WIS saves automatically fail within 4 turns.");
	});

	it("describes ongoing automatic saves without redundant wording", () => {
		expect(
			formatEffect({
				type: "modifyRoll",
				target: "self",
				roll: "savingThrow",
				attribute: "dexterity",
				mode: "automaticSuccess",
				duration: { unit: "turns", value: 3 },
			}),
		).toBe("Your DEX saves automatically succeed for 3 turns.");
	});

	it("uses gain for self roll benefits and receives for enemy roll penalties", () => {
		expect(
			formatEffect({
				type: "modifyRoll",
				target: "self",
				roll: "savingThrow",
				mode: "advantage",
				duration: { unit: "battles", value: 1 },
			}),
		).toBe("Gain advantage on your saves for 1 battle.");
		expect(
			formatEffect({
				type: "modifyRoll",
				target: "enemy",
				roll: "savingThrow",
				mode: "disadvantage",
				duration: { unit: "battles", value: 1 },
			}),
		).toBe("The enemy receives disadvantage on saves for 1 battle.");
		expect(
			formatEffect({
				type: "modifyRoll",
				target: "self",
				roll: "savingThrow",
				attribute: "dexterity",
				mode: "disadvantage",
				duration: { unit: "battles", value: 1 },
			}),
		).toBe("Receive disadvantage on your DEX saves for 1 battle.");
	});

	it("describes damage rolls as attacks", () => {
		expect(
			formatEffect({
				type: "attack",
				target: "enemy",
				attribute: "dexterity",
				proficient: true,
				damage: [
					{
						type: "damage",
						target: "enemy",
						damageType: "piercing",
						damageClass: "physical",
						dice: "1d8",
						attribute: "dexterity",
					},
				],
				attackRiders: [],
			}),
		).toBe("Attack for 1d8 + DEX piercing damage.");
	});

	it.each([
		[undefined, undefined, "Attack using INT for 1d6 fire damage."],
		["wisdom", undefined, "Attack using INT for 1d6 + WIS fire damage."],
		["intelligence", "advantage", "Attack with advantage for 1d6 + INT fire damage."],
	] as const)(
		"retains distinct attack attributes and roll modes (%s, %s)",
		(attribute, rollMode, expected) => {
			const effect = attackEffectSchema.parse({
				type: "attack",
				attribute: "intelligence",
				rollMode,
				damage: [
					{
						type: "damage",
						dice: "1d6",
						damageType: "fire",
						damageClass: "magical",
						attribute,
					},
				],
			});
			expect(formatEffect(effect)).toBe(expected);
		},
	);

	it("keeps several damage components under one attack", () => {
		const effect = attackEffectSchema.parse({
			type: "attack",
			attribute: "intelligence",
			damage: [
				{
					type: "damage",
					dice: "1d6",
					damageType: "fire",
					damageClass: "magical",
					attribute: "intelligence",
				},
				{ type: "damage", dice: "1d4", damageType: "cold", damageClass: "magical" },
			],
		});
		expect(formatEffect(effect)).toBe(
			"Attack using INT for 1d6 + INT fire damage and 1d4 cold damage.",
		);
	});

	it("keeps grouped consequences under one failed save without repeating the successful outcome", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "constitution", dc: { attribute: "dexterity" } },
			effects: [
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "stunned",
						duration: { unit: "turns", value: 1 },
					},
				},
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "silenced",
						duration: { unit: "turns", value: 2 },
					},
				},
			],
		});
		expect(formatEffect(effect)).toBe(
			"Failed CON save: stun the enemy for 1 turn. Silence the enemy for 2 turns. Uses your DEX modifier.",
		);
	});

	it("describes battle-duration effects with singular and plural labels", () => {
		expect(
			formatEffect({
				type: "modifyStat",
				target: "self",
				stat: "armourClass",
				value: 6,
				duration: { unit: "battles", value: 3 },
			}),
		).toBe("Increase your Armour Class by 6 for 3 battles.");
		expect(
			formatEffect({
				type: "shield",
				target: "self",
				amount: 4,
				duration: { unit: "battles", value: 1 },
			}),
		).toBe("Gain a 4-point shield for 1 battle.");
	});

	it("formats and classifies active automatic roll outcomes", () => {
		const effect = {
			id: "automatic-critical",
			type: "modifyRoll" as const,
			sourceCombatantId: "player",
			sourceSide: "player" as const,
			source: {
				type: "skill" as const,
				skillId: "focus_energy" as const,
				sourceName: "Focus Energy",
				sourceEffectKey: "effect:0",
			},
			duration: { unit: "turns" as const, remaining: 3 },
			remainingCharges: 1,
			roll: "attack" as const,
			mode: "automaticCritical" as const,
		};
		expect(formatActiveEffectDetail(effect)).toBe("Automatic critical hits");
		expect(getActiveEffectTone(effect)).toBe("positive");
	});
});
