import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "foul_shot",
	name: "Foul Shot",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw causes poison damage over time.",
	icon: "skills/common/foul_shot.png",
	pool: "common",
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
								dc: { attribute: "dexterity" },
							},
							effects: [
								{
									effect: {
										type: "damageOverTime",
										target: "enemy",
										damageType: "poison",
										damageClass: "other",
										dice: "1d4",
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
