import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "ice_elemental",
	name: "Ice Elemental",
	shortName: "Elemental",
	description:
		"A spirit of bitter cold that freezes flesh with a touch. Once bound to preserve the tower’s stores, it has turned whole floors into sealed chambers of ice.",
	portrait: "enemies/tower/ice_elemental.png",
	rank: "normal",
	threat: 28,
	attributes: {
		strength: 24,
		dexterity: 18,
		constitution: 19,
		intelligence: 8,
		wisdom: 11,
		charisma: 11,
	},
	combat: {
		hitDie: "1d10",
		armourClass: 20,
		initiative: 12,
		damageAffinities: {
			resistances: ["acid", "crushing", "lightning", "piercing", "slashing"],
			immunities: ["cold", "poison"],
			vulnerabilities: ["fire"],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Freezing Touch",
			icon: "skills/wizard/deep_freeze.png",
			attackAttribute: "strength",
			damage: {
				dice: "2d8",
				type: "cold",
				damageClass: "magical",
				attribute: "strength",
			},
			attackRiders: [
				{
					timing: "onHit",
					effects: [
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
		skillIds: ["double_strike", "flash_freeze"],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: ["strength", "constitution"],
	},
	encounter: {
		zone: "tower",
		weight: 1,
	},
	tags: [],
});
