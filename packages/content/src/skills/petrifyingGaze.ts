import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "petrifying_gaze",
	name: "Petrifying Gaze",
	description: "Stun the enemy on a failed Constitution saving throw.",
	icon: "skills/common/petrifying_gaze.png",
	pool: "common",
	kind: "technique",
	category: "debuff",
	rarity: "uncommon",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "constitution", bonus: 2 },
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
	],
	tags: [],
});
