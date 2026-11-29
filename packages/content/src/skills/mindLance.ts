import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "mind_lance",
	name: "Mind Lance",
	description: "Deal necrotic damage to the enemy, halved on a successful Wisdom saving throw.",
	icon: "skills/common/mind_lance.png",
	pool: "common",
	kind: "spell",
	category: "damage",
	rarity: "uncommon",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: {
					attribute: "intelligence",
				},
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "4d8",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
