import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "piranhasaur",
	name: "Piranhasaur",
	shortName: "Piranhasaur",
	description:
		"An amphibious reptile that tracks wounded prey by the scent of blood. Reaching dry land offers little protection from something equally happy to run.",
	portrait: "enemies/ocean/piranhasaur.png",
	rank: "normal",
	threat: 17,
	attributes: {
		strength: 16,
		dexterity: 14,
		constitution: 14,
		intelligence: 6,
		wisdom: 12,
		charisma: 5,
	},
	combat: {
		hitDie: "1d8",
		armourClass: 13,
		initiative: 11,
		damageAffinities: {
			resistances: ["cold"],
			immunities: [],
			vulnerabilities: [],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Bite",
			icon: "skills/common/bite.png",
			attackAttribute: "strength",
			damage: {
				dice: "1d6",
				type: "piercing",
				damageClass: "physical",
				attribute: "strength",
			},
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "damage",
							target: "enemy",
							damageType: "cold",
							damageClass: "other",
							dice: "1d8",
						},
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
										type: "modifyRoll",
										target: "enemy",
										roll: "attack",
										mode: "disadvantage",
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
		skillIds: ["detect_blood", "drag_down_under"],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: [],
	},
	encounter: {
		zone: "ocean",
		weight: 1,
	},
	tags: [],
});
