import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "deep_freezing",
	name: "Deep-Freezing",
	position: "prefix",
	rarity: "epic",
	weight: 0.5,
	appliesTo: [{ itemTypes: ["weapon"] }],
	attackRiders: [
		{
			timing: "onHit",
			effects: [
				{
					type: "savingThrow",
					target: "enemy",
					check: {
						attribute: "constitution",
						dc: { base: 17, includeProficiency: false, bonus: 0 },
					},
					effects: [
						{
							effect: {
								type: "modifyStat",
								target: "enemy",
								stat: "attackRollBonus",
								value: -2,
								duration: { unit: "turns", value: 2 },
							},
						},
						{
							effect: {
								type: "modifyDamage",
								target: "enemy",
								operation: "multiply",
								value: 0.75,
								duration: { unit: "turns", value: 2 },
							},
						},
					],
				},
			],
		},
	],
});
