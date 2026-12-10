import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "cursed_ink",
	name: "Cursed Ink",
	description:
		"Give the enemy disadvantage on attack rolls and reduce their Initiative on a failed Dexterity saving throw.",
	icon: "skills/unique/cursed_ink.png",
	pool: "unique",
	kind: "technique",
	category: "debuff",
	rarity: "rare",
	maxUses: 2,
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
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 6 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "initiative",
						value: -4,
						duration: { unit: "turns", value: 6 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
