import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "mind_duel",
	name: "Mind Duel",
	description:
		"You and the enemy each make an Intelligence saving throw. On a failed save, that combatant is stunned for 2 turns.",
	icon: "skills/unique/mind_duel.png",
	pool: "unique",
	kind: "spell",
	category: "debuff",
	rarity: "rare",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "intelligence",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "stunned",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
			],
		},
		{
			type: "savingThrow",
			target: "self",
			check: {
				attribute: "intelligence",
				dc: { base: 13, includeProficiency: false },
			},
			effects: [
				{
					effect: {
						type: "applyStatus",
						target: "self",
						statusId: "stunned",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
