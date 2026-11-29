import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "chilling",
	name: "Chilling",
	position: "prefix",
	rarity: "rare",
	weight: 0.75,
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
						dc: { base: 15, includeProficiency: false, bonus: 0 },
					},
					effects: [
						{
							effect: {
								type: "modifyStat",
								target: "enemy",
								stat: "attackRollBonus",
								value: -1,
								duration: { unit: "turns", value: 2 },
							},
						},
					],
				},
			],
		},
	],
});
