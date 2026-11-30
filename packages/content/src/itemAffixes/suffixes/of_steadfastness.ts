import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "of_steadfastness",
	name: "of Steadfastness",
	position: "suffix",
	rarity: "rare",
	appliesTo: [
		{
			itemTypes: ["armour"],
			armourSlots: ["body"],
		},
	],
	modifiers: [
		{
			type: "grantTrait",
			trait: "stunImmunity",
		},
	],
});
