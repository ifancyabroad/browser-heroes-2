import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "incendiary",
	name: "Incendiary",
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
								type: "damageOverTime",
								target: "enemy",
								damageType: "fire",
								damageClass: "magical",
								dice: "1d6",
								duration: { unit: "turns", value: 2 },
							},
						},
					],
				},
			],
		},
	],
});
