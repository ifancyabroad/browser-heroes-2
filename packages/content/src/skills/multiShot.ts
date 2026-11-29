import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "multi_shot",
	name: "Multi Shot",
	description: "Make three weapon attacks with reduced damage.",
	icon: "skills/common/multi_shot.png",
	pool: "common",
	kind: "weaponAttack",
	category: "damage",
	rarity: "uncommon",
	maxUses: 2,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.5,
			attackRiders: [],
		},
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.5,
			attackRiders: [],
		},
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.5,
			attackRiders: [],
		},
	],
	tags: [],
});
