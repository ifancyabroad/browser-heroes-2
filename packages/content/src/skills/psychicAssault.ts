import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "psychic_assault",
	name: "Psychic Assault",
	description: "Deal necrotic damage to the enemy, halved on a successful Wisdom saving throw.",
	icon: "skills/unique/psychic_assault.png",
	pool: "unique",
	kind: "spell",
	category: "damage",
	rarity: "rare",
	maxUses: 8,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "5d8",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
