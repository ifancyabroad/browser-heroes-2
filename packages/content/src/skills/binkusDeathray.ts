import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "binkus_deathray",
	name: "Binkus' Deathray",
	description: "Deal necrotic and fire damage to the enemy.",
	icon: "skills/unique/binkus_deathray.png",
	pool: "unique",
	kind: "spell",
	category: "damage",
	rarity: "legendary",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						attackRange: "ranged",
						dice: "8d10",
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
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						attackRange: "ranged",
						dice: "8d10",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
