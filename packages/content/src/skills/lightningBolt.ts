import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "lightning_bolt",
	name: "Lightning Bolt",
	description: "Deal lightning damage to the enemy.",
	icon: "skills/wizard/lightning_bolt.png",
	pool: "wizard",
	kind: "spell",
	category: "damage",
	rarity: "uncommon",
	maxUses: 6,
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
						damageType: "lightning",
						damageClass: "magical",
						attackRange: "ranged",
						dice: "3d10",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
