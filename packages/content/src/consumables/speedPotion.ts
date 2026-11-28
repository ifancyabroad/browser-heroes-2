import { buildConsumable } from "../builders/buildConsumable";

export default buildConsumable({
	id: "speedPotion",
	name: "Potion of Speed",
	description: "Act first for the rest of battle.",
	icon: "consumables/Alchemy_24_energy_potion.png",
	basePrice: 120,
	priceScaling: 1,
	maxCarry: 2,
	effects: [
		{
			type: "applyStatus",
			target: "self",
			statusId: "haste",
			duration: { unit: "battles", value: 1 },
		},
	],
});
