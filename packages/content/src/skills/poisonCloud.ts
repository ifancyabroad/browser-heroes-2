import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "poison_cloud",
	name: "Poison Cloud",
	description:
		"Deal poison damage to the enemy. A failed Constitution saving throw also causes poison damage over time.",
	icon: "skills/common/poison_cloud.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "epic",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: {
					base: 8,
					attribute: "dexterity",
					includeProficiency: true,
					bonus: 3,
				},
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "poison",
						damageClass: "other",
						dice: "4d6",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "poison",
						damageClass: "other",
						dice: "2d4",
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
