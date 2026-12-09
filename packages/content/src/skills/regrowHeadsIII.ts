import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "regrow_heads_iii",
	name: "Regrow Heads III",
	description: "Restore your HP and increase your damage dealt by 25% for the battle.",
	icon: "skills/unique/regrow_heads.png",
	pool: "unique",
	kind: "technique",
	category: "heal",
	rarity: "legendary",
	maxUses: 1,
	effects: [
		{
			type: "heal",
			target: "self",
			dice: "8d10",
			attribute: "constitution",
		},
		{
			type: "modifyDamage",
			target: "self",
			operation: "multiply",
			value: 1.25,
			duration: { unit: "battles", value: 1 },
		},
	],
	tags: [],
});
