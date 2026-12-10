import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "horrifying_visage",
	name: "Horrifying Visage",
	description:
		"Give the enemy disadvantage on attack rolls and reduce their physical damage dealt on a failed Wisdom saving throw.",
	icon: "skills/common/horrifying_visage.png",
	pool: "common",
	kind: "technique",
	category: "debuff",
	rarity: "legendary",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 10 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "modifyDamage",
						target: "enemy",
						damageClass: "physical",
						operation: "multiply",
						value: 0.5,
						duration: { unit: "turns", value: 10 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
