import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "fireball",
	name: "Fireball",
	description:
		"Deal fire damage to the enemy. A failed Dexterity saving throw also causes fire damage over time.",
	icon: "skills/warlock/fireball.png",
	pool: "warlock",
	kind: "spell",
	category: "damage",
	rarity: "rare",
	maxUses: 4,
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
						attackRange: "ranged",
						dice: "6d6",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						dice: "1d6",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
