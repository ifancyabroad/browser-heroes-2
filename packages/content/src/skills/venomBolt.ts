import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "venom_bolt",
	name: "Venom Bolt",
	description: "Make a ranged spell attack that deals poison damage.",
	icon: "skills/common/venom_bolt.png",
	pool: "common",
	kind: "spellAttack",
	category: "damage",
	rarity: "common",
	maxUses: 15,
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
					damageType: "poison",
					damageClass: "magical",
					attackRange: "ranged",
					dice: "1d10",
					attribute: "intelligence",
				},
			],
			attackRiders: [],
		},
	],
	tags: [],
});
