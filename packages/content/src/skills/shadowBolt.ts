import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "shadow_bolt",
	name: "Shadow Bolt",
	description:
		"Make a ranged spell attack that deals necrotic damage. On hit, also reduce the enemy's physical damage dealt.",
	icon: "skills/warlock/shadow_bolt.png",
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
					damageType: "necrotic",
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
							type: "modifyDamage",
							target: "enemy",
							damageClass: "physical",
							operation: "add",
							value: -2,
							duration: { unit: "turns", value: 2 },
						},
					],
				},
			],
		},
	],
	tags: [],
});
