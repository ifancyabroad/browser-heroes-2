import { buildConsumable } from "../builders/buildConsumable";

export default buildConsumable({
	id: "healingPotion",
	name: "Healing Potion",
	description: "Restore 50% of max HP.",
	icon: "consumables/Res_49_health.png",
	basePrice: 20,
	priceScaling: 1,
	maxCarry: 3,
	effects: [
		{
			type: "heal",
			target: "self",
			percent: 0.5,
		},
	],
});
