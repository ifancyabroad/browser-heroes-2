import { buildFeat } from "../builders/buildFeat";

export default buildFeat({
	id: "duelist",
	name: "Duelist",
	description:
		"Increase your attack roll bonus. On hit, a failed Dexterity saving throw gives the enemy disadvantage on their next attack roll.",
	icon: "feats/Skill_Parry_nb.png",
	kind: "martial",
	category: "offensive",
	modifiers: [
		{
			type: "modifyStat",
			stat: "attackRollBonus",
			value: 3,
		},
	],
	attackRiders: [
		{
			timing: "onHit",
			effects: [
				{
					type: "savingThrow",
					target: "enemy",
					check: {
						attribute: "dexterity",
						dc: {
							attribute: "dexterity",
						},
					},
					effects: [
						{
							effect: {
								type: "modifyRoll",
								target: "enemy",
								roll: "attack",
								mode: "disadvantage",
								charges: 1,
								duration: {
									unit: "turns",
									value: 1,
								},
							},
						},
					],
				},
			],
		},
	],
	tags: [],
});
