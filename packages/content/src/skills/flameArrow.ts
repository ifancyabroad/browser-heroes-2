import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "flame_arrow",
	name: "Flame Arrow",
	description:
		"Make a ranged spell attack that deals fire damage. On hit, also cause fire damage over time.",
	icon: "skills/warlock/flame_arrow.png",
	pool: "warlock",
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
					damageType: "fire",
					damageClass: "magical",
					attackRange: "ranged",
					dice: "1d10",
					attribute: "intelligence",
				},
			],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "damageOverTime",
							target: "enemy",
							damageType: "fire",
							damageClass: "magical",
							dice: "1d6",
							duration: { unit: "turns", value: 2 },
						},
					],
				},
			],
		},
	],
	tags: [],
});
