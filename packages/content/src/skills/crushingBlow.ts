import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "crushing_blow",
	name: "Crushing Blow",
	description:
		"Make a weapon attack that deals crushing damage, plus additional crushing damage on hit. On hit, a failed Constitution saving throw also reduces the enemy's Initiative.",
	icon: "skills/barbarian/crushing_blow.png",
	pool: "barbarian",
	kind: "weaponAttack",
	category: "damage",
	rarity: "uncommon",
	maxUses: 6,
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
							type: "damage",
							target: "enemy",
							damageType: "crushing",
							damageClass: "physical",
							dice: "1d6",
						},
					],
				},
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
										type: "modifyStat",
										target: "enemy",
										stat: "initiative",
										value: -2,
										duration: { unit: "turns", value: 2 },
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
