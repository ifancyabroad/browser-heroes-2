import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "sunburst",
	name: "Sunburst",
	description:
		"Deal radiant damage to the enemy. A failed Constitution saving throw also gives them disadvantage on attack rolls.",
	icon: "skills/cleric/sunburst.png",
	pool: "cleric",
	kind: "prayer",
	category: "damage",
	rarity: "legendary",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "radiant",
						damageClass: "magical",
						dice: "8d6",
						attribute: "wisdom",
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
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
