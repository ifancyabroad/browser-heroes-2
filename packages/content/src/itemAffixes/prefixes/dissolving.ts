import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "dissolving",
	name: "Dissolving",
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
								type: "damageOverTime",
								target: "enemy",
								damageType: "acid",
								damageClass: "magical",
								dice: "2d4",
								duration: { unit: "turns", value: 3 },
							},
						},
						{
							effect: {
								type: "modifyDamageTaken",
								target: "enemy",
								damageType: "acid",
								operation: "multiply",
								value: 1.25,
								duration: { unit: "turns", value: 2 },
							},
						},
					],
				},
			],
		},
	],
});
