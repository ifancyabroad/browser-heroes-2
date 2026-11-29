import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "consume_flesh",
	name: "Consume Flesh",
	description:
		"Make a melee bite attack that deals piercing damage. On hit, restore your HP with a separate healing roll.",
	icon: "skills/unique/consume_flesh.png",
	pool: "unique",
	kind: "technique",
	category: "heal",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "strength",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "piercing",
					damageClass: "physical",
					attackRange: "melee",
					dice: "3d8",
					attribute: "strength",
				},
			],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "heal",
							target: "self",
							dice: "3d6",
							attribute: "constitution",
						},
					],
				},
			],
		},
	],
	tags: [],
});
