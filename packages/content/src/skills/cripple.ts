import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "cripple",
	name: "Cripple",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw reduces the enemy's Initiative.",
	icon: "skills/common/cripple.png",
	pool: "common",
	kind: "weaponAttack",
	category: "debuff",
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
								dc: { attribute: "dexterity" },
							},
							effects: [
								{
									effect: {
										type: "modifyStat",
										target: "enemy",
										stat: "initiative",
										value: -3,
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
