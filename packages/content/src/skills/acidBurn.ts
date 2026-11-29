import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_burn",
	name: "Acid Burn",
	description:
		"Deal acid damage to the enemy. A failed Dexterity saving throw also reduces their Armour Class and causes acid damage over time.",
	icon: "skills/thief/acid_burn.png",
	pool: "thief",
	kind: "technique",
	category: "debuff",
	rarity: "uncommon",
	maxUses: 4,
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
						damageType: "acid",
						damageClass: "other",
						dice: "2d6",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "armourClass",
						value: -6,
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "acid",
						damageClass: "other",
						dice: "2d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
