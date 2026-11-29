import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "chill_touch",
	name: "Chill Touch",
	description:
		"Make a melee spell attack that deals cold damage. On hit, a failed Constitution saving throw prevents the enemy from healing for the current battle.",
	icon: "skills/occultist/chill_touch.png",
	pool: "occultist",
	kind: "spellAttack",
	category: "damage",
	rarity: "uncommon",
	maxUses: 6,
	effects: [
		{
			type: "attack",
			target: "enemy",
			attribute: "wisdom",
			proficient: true,
			damage: [
				{
					type: "damage",
					target: "enemy",
					damageType: "cold",
					damageClass: "magical",
					attackRange: "melee",
					dice: "4d6",
					attribute: "wisdom",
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
								attribute: "constitution",
								dc: { attribute: "wisdom" },
							},
							effects: [
								{
									effect: {
										type: "modifyHealing",
										target: "enemy",
										multiplier: 0,
										duration: { unit: "battles", value: 1 },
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
