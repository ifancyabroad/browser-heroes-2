import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "power_word_stun",
	name: "Power Word: Stun",
	description: "Stun the enemy on a failed Constitution saving throw.",
	icon: "skills/occultist/power_word_stun.png",
	pool: "occultist",
	kind: "spell",
	category: "debuff",
	rarity: "legendary",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "stunned",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
