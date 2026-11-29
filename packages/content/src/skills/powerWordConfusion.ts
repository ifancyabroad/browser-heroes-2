import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "power_word_confusion",
	name: "Power Word: Confusion",
	description:
		"Give the enemy disadvantage on attack rolls and silence them, each requiring a separate failed Wisdom saving throw.",
	icon: "skills/occultist/power_word_confusion.png",
	pool: "occultist",
	kind: "spell",
	category: "debuff",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "silenced",
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
