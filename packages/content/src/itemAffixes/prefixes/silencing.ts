import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "silencing",
	name: "Silencing",
	position: "prefix",
	rarity: "epic",
	weight: 0.5,
	appliesTo: [
		{
			itemTypes: ["weapon"],
			weaponTypes: ["dagger", "wand"],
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
						attribute: "wisdom",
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
								statusId: "silenced",
								duration: { unit: "turns", value: 2 },
							},
						},
					],
				},
			],
		},
	],
});
