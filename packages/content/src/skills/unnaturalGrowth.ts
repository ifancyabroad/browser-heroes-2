import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "unnatural_growth",
	name: "Unnatural Growth",
	description: "Increase your physical damage dealt and maximum HP for the battle.",
	icon: "skills/unique/unnatural_growth.png",
	pool: "unique",
	kind: "technique",
	category: "buff",
	rarity: "epic",
	maxUses: 1,
	effects: [
		{
			type: "modifyDamage",
			target: "self",
			damageClass: "physical",
			operation: "multiply",
			value: 1.5,
			duration: { unit: "battles", value: 1 },
		},
		{
			type: "modifyStat",
			target: "self",
			stat: "maxHpBonus",
			value: 60,
			duration: { unit: "battles", value: 1 },
		},
	],
	tags: [],
});
