import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "fracture",
	name: "Fracture",
	description:
		"Make a weapon attack with increased damage, dealt as piercing damage. On hit, a failed Constitution saving throw makes the enemy vulnerable to piercing damage.",
	icon: "skills/assassin/fracture.png",
	pool: "assassin",
	kind: "weaponAttack",
	category: "debuff",
	rarity: "epic",
	maxUses: 3,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 1.25,
			damageTypeOverride: "piercing",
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
										type: "modifyDamageAffinity",
										target: "enemy",
										affinity: "vulnerability",
										operation: "add",
										damageType: "piercing",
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
