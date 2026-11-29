import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "breath_of_the_dawnflame",
	name: "Breath of the Dawnflame",
	description: "Deal fire and radiant damage to the enemy.",
	icon: "skills/unique/breath_of_the_dawnflame.png",
	pool: "unique",
	kind: "spell",
	category: "damage",
	rarity: "legendary",
	maxUses: 5,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						dice: "12d6",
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
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "radiant",
						damageClass: "magical",
						dice: "12d6",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
