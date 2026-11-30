import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "drag_down_under",
	name: "Drag Down Under",
	description:
		"On a failed Strength saving throw, drag the enemy underwater, silencing them and dealing cold damage over time.",
	icon: "skills/common/drag_down_under.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: { attribute: "strength", bonus: 3 },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "cold",
						damageClass: "other",
						dice: "6d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "silenced",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
