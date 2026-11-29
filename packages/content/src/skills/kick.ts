import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "kick",
	name: "Kick",
	description:
		"Make a melee attack that deals crushing damage and stuns the enemy for 1 turn on hit.",
	icon: "skills/thief/kick.png",
	pool: "thief",
	kind: "technique",
	category: "debuff",
	rarity: "common",
	maxUses: 3,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "dexterity",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "crushing",
					damageClass: "physical",
					attackRange: "melee",
					dice: "1d4",
					attribute: "dexterity",
				},
			],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "applyStatus",
							target: "enemy",
							statusId: "stunned",
							duration: { unit: "turns", value: 1 },
						},
					],
				},
			],
		},
	],
	tags: [],
});
