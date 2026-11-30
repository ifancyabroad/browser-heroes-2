import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "of_the_mountain",
	name: "of the Mountain",
	position: "suffix",
	rarity: "epic",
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
		{
			type: "modifyStat",
			stat: "constitution",
			value: 2,
		},
	],
});
