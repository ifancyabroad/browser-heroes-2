import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "dragon_breath",
	name: "Dragon Breath",
	description: "Deal fire damage to the enemy.",
	icon: "skills/warlock/dragon_breath.png",
	pool: "warlock",
	kind: "spell",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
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
						damageType: "fire",
						damageClass: "magical",
						dice: "10d6",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
