import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "poison_strike",
	name: "Poison Strike",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw causes additional poison damage immediately and over time.",
	icon: "skills/assassin/poison_strike.png",
	pool: "assassin",
	kind: "weaponAttack",
	category: "damage",
	rarity: "rare",
	maxUses: 6,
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
										dice: "2d4",
										duration: { unit: "turns", value: 3 },
									},
								},
								{
									effect: {
										type: "damage",
										target: "enemy",
										damageType: "poison",
										damageClass: "other",
										dice: "3d6",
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
