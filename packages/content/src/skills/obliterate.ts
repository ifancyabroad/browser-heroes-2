import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "obliterate",
	name: "Obliterate",
	description:
		"Deal crushing damage to the enemy. A failed Constitution saving throw also increases all damage they take.",
	icon: "skills/common/obliterate.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "legendary",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "crushing",
						damageClass: "physical",
						attackRange: "melee",
						dice: "6d12",
					},
					onSuccess: "halfDamage",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "modifyDamageTaken",
						target: "enemy",
						operation: "multiply",
						value: 1.5,
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
