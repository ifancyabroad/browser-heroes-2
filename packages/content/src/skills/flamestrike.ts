import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "flamestrike",
	name: "Flamestrike",
	description:
		"Deal radiant and fire damage to the enemy. A failed Dexterity saving throw also causes fire damage over time.",
	icon: "skills/cleric/flamestrike.png",
	pool: "cleric",
	kind: "prayer",
	category: "damage",
	rarity: "rare",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "radiant",
						damageClass: "magical",
						dice: "2d6",
						attribute: "wisdom",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						dice: "2d6",
						attribute: "wisdom",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						dice: "1d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
