import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "of_fortification",
	name: "of Fortification",
	position: "suffix",
	rarity: "rare",
	appliesTo: [
		{
			itemTypes: ["armour"],
			armourSlots: ["helmet"],
		},
	],
	modifiers: [
		{
			type: "grantTrait",
			trait: "criticalHitImmunity",
		},
	],
});
