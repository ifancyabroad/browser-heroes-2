import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "shield_bash",
	name: "Shield Bash",
	description:
		"Make a melee attack that deals crushing damage. On hit, a failed Constitution saving throw stuns the enemy for 1 turn.",
	icon: "skills/common/shield_bash.png",
	pool: "common",
	kind: "technique",
	category: "damage",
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
					dice: "3d8",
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
										duration: { unit: "turns", value: 1 },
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
