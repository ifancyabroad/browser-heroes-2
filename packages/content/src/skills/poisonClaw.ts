import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "poison_claw",
	name: "Poison Claw",
	description:
		"Make a weapon attack. On hit, a failed Constitution saving throw causes additional poison damage.",
	icon: "skills/common/poison_claw.png",
	pool: "common",
	kind: "weaponAttack",
	category: "damage",
	rarity: "common",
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
								dc: { attribute: "constitution" },
							},
							effects: [
								{
									effect: {
										type: "damage",
										target: "enemy",
										damageType: "poison",
										damageClass: "other",
										dice: "1d4",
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
