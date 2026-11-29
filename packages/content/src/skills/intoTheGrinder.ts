import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "into_the_grinder",
	name: "Into the Grinder",
	description:
		"Deal crushing damage to the enemy. A failed Strength saving throw also reduces their Armour Class and triggers a Constitution saving throw against ongoing acid damage.",
	icon: "skills/unique/into_the_grinder.png",
	pool: "unique",
	kind: "technique",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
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
						type: "savingThrow",
						target: "enemy",
						check: {
							attribute: "constitution",
							dc: { attribute: "strength" },
						},
						effects: [
							{
								effect: {
									type: "damageOverTime",
									target: "enemy",
									damageType: "acid",
									damageClass: "other",
									dice: "2d6",
									duration: { unit: "turns", value: 3 },
								},
								onSuccess: "noEffect",
							},
						],
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
