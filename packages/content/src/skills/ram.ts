import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "ram",
	name: "Ram",
	description:
		"Make a weapon attack that deals crushing damage. On hit, a failed Strength saving throw reduces the enemy's Initiative.",
	icon: "skills/common/ram.png",
	pool: "common",
	kind: "weaponAttack",
	category: "damage",
	rarity: "common",
	maxUses: 1,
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
								attribute: "strength",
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
