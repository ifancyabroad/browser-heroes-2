import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "uppercut",
	name: "Uppercut",
	description:
		"Make a melee attack that deals crushing damage. On hit, a failed Constitution saving throw stuns the enemy for 2 turns.",
	icon: "skills/fighter/uppercut.png",
	pool: "fighter",
	kind: "technique",
	category: "debuff",
	rarity: "rare",
	maxUses: 2,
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
					damageType: "crushing",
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
							type: "savingThrow",
							target: "enemy",
							check: {
								attribute: "constitution",
								dc: { attribute: "strength" },
							},
							effects: [
								{
									effect: {
										type: "applyStatus",
										target: "enemy",
										statusId: "stunned",
										duration: { unit: "turns", value: 2 },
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
