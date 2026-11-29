import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "disease_shot",
	name: "Disease Shot",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw causes poison damage over time.",
	icon: "skills/common/disease_shot.png",
	pool: "common",
	kind: "weaponAttack",
	category: "damage",
	rarity: "rare",
	maxUses: 2,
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
										dice: "3d4",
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
