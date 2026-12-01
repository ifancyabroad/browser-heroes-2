import { buildItemAffix } from "../../builders/buildItemAffix";

export default buildItemAffix({
	id: "of_the_sentinel",
	name: "of the Sentinel",
	position: "suffix",
	rarity: "epic",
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
		{
			type: "modifyStat",
			stat: "armourClass",
			value: 1,
		},
	],
});
