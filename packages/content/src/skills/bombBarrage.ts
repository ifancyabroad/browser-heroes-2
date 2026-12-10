import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "bomb_barrage",
	name: "Bomb Barrage",
	description: "Make three weapon shots with reduced damage.",
	icon: "skills/unique/bomb_barrage.png",
	pool: "unique",
	kind: "weaponAttack",
	category: "damage",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.75,
			attackRiders: [],
		},
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.75,
			attackRiders: [],
		},
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 0.75,
			attackRiders: [],
		},
	],
	tags: [],
});
