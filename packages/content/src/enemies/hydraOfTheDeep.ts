import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "hydra_of_the_deep",
	name: "Hydra of the Deep",
	shortName: "Hydra",
	description:
		"A many-headed sea reptile whose freezing breath stills prey before its jaws close in. Severed heads regrow in pairs, leaving it more dangerous with each recovery.",
	portrait: "enemies/ocean/hydra_of_the_deep.png",
	rank: "boss",
	threat: 23,
	attributes: {
		strength: 24,
		dexterity: 10,
		constitution: 24,
		intelligence: 10,
		wisdom: 13,
		charisma: 14,
	},
	combat: {
		hitDie: "1d12",
		armourClass: 18,
		initiative: 10,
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
				dice: "2d6",
				type: "piercing",
				damageClass: "physical",
				attribute: "strength",
			},
		},
		skillIds: [
			"frost_breath",
			"regrow_heads_i",
			"regrow_heads_ii",
			"regrow_heads_iii",
			"dragon_focus",
			"multi_strike",
		],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: ["strength", "constitution", "wisdom"],
	},
	encounter: {
		zone: "ocean",
		weight: 1,
	},
	tags: [],
});
