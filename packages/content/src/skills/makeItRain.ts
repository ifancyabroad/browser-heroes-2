import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "make_it_rain",
	name: "Make it Rain",
	description:
		"Deal fire damage to the enemy. A failed Constitution saving throw also causes fire damage over time.",
	icon: "skills/unique/make_it_rain.png",
	pool: "unique",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "dexterity" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "fire",
						damageClass: "other",
						dice: "6d6",
					},
					onSuccess: "halfDamage",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "dexterity" },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "fire",
						damageClass: "other",
						dice: "2d6",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
