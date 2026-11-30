import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "holy_bolt",
	name: "Holy Bolt",
	description: "Make a ranged attack that deals radiant damage.",
	icon: "skills/cleric/holy_bolt.png",
	pool: "cleric",
	kind: "prayer",
	category: "damage",
	rarity: "common",
	maxUses: 20,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "wisdom",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "radiant",
					damageClass: "magical",
					attackRange: "ranged",
					dice: "1d10",
					attribute: "wisdom",
				},
			],
			attackRiders: [],
		},
	],
	tags: [],
});
