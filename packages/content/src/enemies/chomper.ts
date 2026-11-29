import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "chomper",
	name: "Chomper",
	shortName: "Chomper",
	description:
		"A carnivorous plant that subdues prey with a poisonous bite. It thrives beside busy trails, where fertiliser delivers itself.",
	portrait: "enemies/forest/chomper.png",
	rank: "normal",
	threat: 9,
	attributes: {
		strength: 12,
		dexterity: 14,
		constitution: 10,
		intelligence: 2,
		wisdom: 11,
		charisma: 4,
	},
	combat: {
		hitDie: "1d8",
		armourClass: 10,
		initiative: 9,
		damageAffinities: {
			resistances: [],
			immunities: [],
			vulnerabilities: ["fire"],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Bite",
			icon: "skills/common/bite.png",
			attackAttribute: "dexterity",
			damage: {
				dice: "1d6",
				type: "piercing",
				damageClass: "physical",
				attribute: "dexterity",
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
								dc: { attribute: "constitution" },
							},
							effects: [
								{
									effect: {
										type: "damageOverTime",
										target: "enemy",
										damageType: "poison",
										damageClass: "other",
										dice: "1d4",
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
		skillIds: ["growth"],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: [],
	},
	encounter: {
		zone: "forest",
		weight: 1,
	},
	tags: [],
});
