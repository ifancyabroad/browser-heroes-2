import { buildConsumable } from "../builders/buildConsumable";

export default buildConsumable({
	id: "explosivePotion",
	name: "Explosive Potion",
	description: "Deal 3d6 fire damage.",
	icon: "consumables/Alchemy_34_bigenergy_flask.png",
	basePrice: 100,
	priceScaling: 0,
	maxCarry: 3,
	effects: [
		{
			type: "damage",
			target: "enemy",
			dice: "3d6",
			damageType: "fire",
			damageClass: "other",
		},
	],
});
