import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "creeping_darkness",
	name: "Creeping Darkness",
	description: "Reduce the enemy's attack roll bonus on a failed Wisdom saving throw.",
	icon: "skills/common/creeping_darkness.png",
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
				attribute: "wisdom",
				dc: { attribute: "constitution" },
			},
			effects: [
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "attackRollBonus",
						value: -8,
						duration: { unit: "battles", value: 1 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
