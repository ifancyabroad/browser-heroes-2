import { buildConsumable } from "../builders/buildConsumable";

export default buildConsumable({
	id: "invisibilityPotion",
	name: "Potion of Invisibility",
	description: "Prevent enemy attacks and enable escape.",
	icon: "consumables/Alchemy_35_invisibility_flask.png",
	basePrice: 400,
	priceScaling: 1,
	maxCarry: 1,
	effects: [
		{
			type: "applyStatus",
			target: "self",
			statusId: "invisible",
			duration: { unit: "turns", value: 4 },
		},
	],
});
