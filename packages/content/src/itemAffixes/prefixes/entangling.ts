import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "entangling",
	name: "Entangling",
	position: "prefix",
	rarity: "rare",
	weight: 0.75,
	appliesTo: [
		{
			itemTypes: ["weapon"],
			weaponTypes: ["flail"],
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
							base: 15,
							includeProficiency: false,
							bonus: 0,
						},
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
					],
				},
			],
		},
	],
});
