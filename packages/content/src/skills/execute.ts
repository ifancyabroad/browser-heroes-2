import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "execute",
	name: "Execute",
	description:
		"Make a weapon attack with increased damage. On hit, a failed Constitution saving throw causes slashing damage over time.",
	icon: "skills/unique/execute.png",
	pool: "unique",
	kind: "weaponAttack",
	category: "damage",
	rarity: "epic",
	maxUses: 1,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 2.5,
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
										type: "damageOverTime",
										target: "enemy",
										damageType: "slashing",
										damageClass: "physical",
										dice: "2d4",
										duration: { unit: "turns", value: 4 },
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
