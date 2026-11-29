import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "deafening_roar",
	name: "Deafening Roar",
	description:
		"Give the enemy disadvantage on attack rolls and reduce their saving throw bonus, each requiring a separate failed Constitution saving throw.",
	icon: "skills/common/deafening_roar.png",
	pool: "common",
	kind: "technique",
	category: "debuff",
	rarity: "epic",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "strength" },
			},
			effects: [
				{
					effect: {
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 10 },
					},
					onSuccess: "noEffect",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "strength" },
			},
			effects: [
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "savingThrowBonus",
						value: -4,
						duration: { unit: "turns", value: 10 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
