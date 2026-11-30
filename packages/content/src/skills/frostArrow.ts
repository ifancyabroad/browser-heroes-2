import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "frost_arrow",
	name: "Frost Arrow",
	description:
		"Make a ranged spell attack that deals cold damage. On hit, also reduce the enemy's Initiative.",
	icon: "skills/wizard/frost_arrow.png",
	pool: "wizard",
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
					damageType: "cold",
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
							type: "modifyStat",
							target: "enemy",
							stat: "initiative",
							value: -2,
							duration: { unit: "turns", value: 3 },
						},
					],
				},
			],
		},
	],
	tags: [],
});
