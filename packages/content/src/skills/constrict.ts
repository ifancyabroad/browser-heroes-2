import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "constrict",
	name: "Constrict",
	description:
		"Deal crushing damage to the enemy. A failed Strength saving throw also reduces their Armour Class and Initiative.",
	icon: "skills/common/constrict.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 5,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: {
					base: 8,
					attribute: "strength",
					includeProficiency: true,
					bonus: 3,
				},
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
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "armourClass",
						value: -4,
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "initiative",
						value: -4,
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
