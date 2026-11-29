import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "draining_kiss",
	name: "Draining Kiss",
	description:
		"Deal necrotic damage to the enemy. A failed Constitution saving throw also reduces their maximum HP.",
	icon: "skills/unique/draining_kiss.png",
	pool: "unique",
	kind: "spell",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "charisma" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						attackRange: "melee",
						dice: "5d10",
						attribute: "charisma",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "maxHpBonus",
						value: -50,
						duration: { unit: "battles", value: 1 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
