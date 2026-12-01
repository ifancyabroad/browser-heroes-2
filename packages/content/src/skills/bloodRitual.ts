import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "blood_ritual",
	name: "Blood Ritual",
	description:
		"Take slashing damage immediately and over time, and deal necrotic damage to the enemy.",
	icon: "skills/warlock/blood_ritual.png",
	pool: "warlock",
	kind: "spell",
	category: "damage",
	rarity: "legendary",
	maxUses: 1,
	effects: [
		{
			type: "damageOverTime",
			target: "self",
			damageType: "slashing",
			damageClass: "physical",
			dice: "1d4",
			duration: { unit: "turns", value: 3 },
		},
		{
			type: "damage",
			target: "self",
			damageType: "slashing",
			damageClass: "physical",
			dice: "1d6",
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "14d10",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
