import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "rend",
	name: "Rend",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw causes slashing damage over time.",
	icon: "skills/fighter/rend.png",
	pool: "fighter",
	kind: "weaponAttack",
	category: "damage",
	rarity: "common",
	maxUses: 4,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 1,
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
