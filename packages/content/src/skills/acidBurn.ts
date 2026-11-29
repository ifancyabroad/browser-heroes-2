import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_burn",
	name: "Acid Burn",
	description:
		"Deal acid damage to the enemy immediately and over time, and reduce their Armour Class.",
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
			],
		},
		{
			type: "modifyStat",
			target: "enemy",
			stat: "armourClass",
			value: -3,
			duration: { unit: "turns", value: 2 },
		},
		{
			type: "damageOverTime",
			target: "enemy",
			damageType: "acid",
			damageClass: "other",
			dice: "2d6",
			duration: { unit: "turns", value: 3 },
		},
	],
	tags: [],
});
