import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "cursing_bolt",
	name: "Cursing Bolt",
	description:
		"Make a ranged spell attack that deals necrotic damage. On hit, a failed Wisdom saving throw gives the enemy disadvantage on saving throws for 4 turns.",
	icon: "skills/warlock/cursing_bolt.png",
	pool: "warlock",
	kind: "spellAttack",
	category: "debuff",
	rarity: "uncommon",
	maxUses: 6,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "intelligence",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "necrotic",
					damageClass: "magical",
					attackRange: "ranged",
					dice: "3d8",
					attribute: "intelligence",
				},
			],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "savingThrow",
							target: "enemy",
							check: {
								attribute: "wisdom",
								dc: { attribute: "intelligence" },
							},
							effects: [
								{
									effect: {
										type: "modifyRoll",
										target: "enemy",
										roll: "savingThrow",
										mode: "disadvantage",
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
