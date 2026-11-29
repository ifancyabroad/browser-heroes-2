import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_spray",
	name: "Acid Spray",
	description:
		"Deal acid damage to the enemy. A failed Dexterity saving throw also reduces their Armour Class.",
	icon: "skills/common/acid_spray.png",
	pool: "common",
	kind: "spell",
	category: "damage",
	rarity: "uncommon",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: {
					base: 8,
					attribute: "dexterity",
					includeProficiency: true,
					bonus: 1,
				},
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "acid",
						damageClass: "magical",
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
						type: "modifyStat",
						target: "enemy",
						stat: "armourClass",
						value: -4,
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
