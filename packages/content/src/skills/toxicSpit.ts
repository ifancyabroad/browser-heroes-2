import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "toxic_spit",
	name: "Toxic Spit",
	description:
		"Deal poison damage to the enemy. A failed Constitution saving throw also causes poison damage over time.",
	icon: "skills/common/toxic_spit.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "poison",
						damageClass: "other",
						attackRange: "ranged",
						dice: "4d6",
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
						type: "damageOverTime",
						target: "enemy",
						damageType: "poison",
						damageClass: "other",
						dice: "2d4",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
