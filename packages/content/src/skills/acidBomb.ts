import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_bomb",
	name: "Acid Bomb",
	description: "Deal fire and acid damage to the enemy and reduce their Armour Class.",
	icon: "skills/thief/acid_bomb.png",
	pool: "thief",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 3,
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
						dice: "4d6",
					},
					onSuccess: "halfDamage",
				},
			],
		},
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
						dice: "4d6",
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
			duration: { unit: "turns", value: 3 },
		},
	],
	tags: [],
});
