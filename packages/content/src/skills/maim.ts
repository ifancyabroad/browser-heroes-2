import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "maim",
	name: "Maim",
	description:
		"Make a weapon attack with increased damage. On hit, a failed Constitution saving throw reduces the enemy's Initiative for the current battle and causes slashing damage over time.",
	icon: "skills/assassin/maim.png",
	pool: "assassin",
	kind: "weaponAttack",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 2,
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "savingThrow",
							target: "enemy",
							check: {
								attribute: "constitution",
								dc: { attribute: "dexterity" },
							},
							effects: [
								{
									effect: {
										type: "modifyStat",
										target: "enemy",
										stat: "initiative",
										value: -4,
										duration: { unit: "battles", value: 1 },
									},
								},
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
