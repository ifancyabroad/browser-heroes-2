import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "shark_bite",
	name: "Shark Bite",
	description:
		"Make a melee bite attack that deals piercing and cold damage. On hit, a failed Constitution saving throw also causes slashing damage over time.",
	icon: "skills/unique/shark_bite.png",
	pool: "unique",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 5,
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
					dice: "2d8",
					attribute: "strength",
				},
			],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "damage",
							target: "enemy",
							damageType: "cold",
							damageClass: "other",
							dice: "2d8",
						},
						{
							type: "savingThrow",
							target: "enemy",
							check: {
								attribute: "constitution",
								dc: { attribute: "strength" },
							},
							effects: [
								{
									effect: {
										type: "damageOverTime",
										target: "enemy",
										damageType: "slashing",
										damageClass: "physical",
										dice: "2d4",
										duration: { unit: "turns", value: 3 },
									},
									onSuccess: "noEffect",
								},
							],
						},
					],
				},
			],
		},
	],
	tags: [],
});
