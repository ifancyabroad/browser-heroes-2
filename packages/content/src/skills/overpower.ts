import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "overpower",
	name: "Overpower",
	description:
		"Deal crushing damage to the enemy. A failed Strength saving throw also reduces their Armour Class.",
	icon: "skills/common/overpower.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: { attribute: "strength" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "crushing",
						damageClass: "physical",
						attackRange: "melee",
						dice: "4d8",
						attribute: "strength",
					},
					onSuccess: "halfDamage",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: { attribute: "strength" },
			},
			effects: [
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "armourClass",
						value: -4,
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
