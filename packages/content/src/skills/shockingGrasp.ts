import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "shocking_grasp",
	name: "Shocking Grasp",
	description: "Make a melee attack that deals lightning damage.",
	icon: "skills/wizard/sparks.png",
	pool: "wizard",
	kind: "spellAttack",
	category: "damage",
	rarity: "common",
	maxUses: 20,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "intelligence",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "lightning",
					damageClass: "magical",
					attackRange: "melee",
					dice: "1d10",
					attribute: "intelligence",
				},
			],
			attackRiders: [],
		},
	],
	tags: [],
});
