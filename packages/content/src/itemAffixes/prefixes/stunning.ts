import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "stunning",
	name: "Stunning",
	position: "prefix",
	rarity: "epic",
	weight: 0.35,
	appliesTo: [
		{
			itemTypes: ["weapon"],
			weaponTypes: [
				"club",
				"greatclub",
				"hammer",
				"warhammer",
				"mace",
				"flail",
				"quarterstaff",
			],
			damageTypes: ["crushing"],
		},
	],
	attackRiders: [
		{
			timing: "onCrit",
			effects: [
				{
					type: "savingThrow",
					target: "enemy",
					check: {
						attribute: "constitution",
						dc: {
							base: 17,
							includeProficiency: false,
							bonus: 0,
						},
					},
					effects: [
						{
							effect: {
								type: "applyStatus",
								target: "enemy",
								statusId: "stunned",
								duration: { unit: "turns", value: 1 },
							},
						},
					],
				},
			],
		},
	],
});
