import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "tenderise",
	name: "Tenderise",
	description:
		"Make a weapon attack that deals crushing damage. On hit, a failed Constitution saving throw increases the physical damage the enemy takes.",
	icon: "skills/barbarian/tenderise.png",
	pool: "barbarian",
	kind: "weaponAttack",
	category: "debuff",
	rarity: "epic",
	maxUses: 4,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 1,
			damageTypeOverride: "crushing",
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
										type: "modifyDamageTaken",
										target: "enemy",
										damageClass: "physical",
										operation: "multiply",
										value: 1.5,
										duration: { unit: "turns", value: 3 },
									},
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
