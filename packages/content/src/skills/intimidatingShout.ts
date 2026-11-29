import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "intimidating_shout",
	name: "Intimidating Shout",
	description:
		"Give the enemy disadvantage on attack rolls and reduce their physical damage dealt on a failed Wisdom saving throw.",
	icon: "skills/barbarian/intimidating_shout.png",
	pool: "barbarian",
	kind: "technique",
	category: "debuff",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "strength" },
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
