import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "holy_bolt",
	name: "Holy Bolt",
	description:
		"Make a ranged spell attack that deals radiant damage. On hit, gain advantage on attack rolls.",
	icon: "skills/cleric/holy_bolt.png",
	pool: "cleric",
	kind: "prayer",
	category: "damage",
	rarity: "common",
	maxUses: 15,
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
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "modifyRoll",
							target: "self",
							roll: "attack",
							mode: "advantage",
							duration: { unit: "turns", value: 1 },
						},
					],
				},
			],
		},
	],
	tags: [],
});
