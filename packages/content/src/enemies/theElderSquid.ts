import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "the_elder_squid",
	name: "The Elder Squid",
	shortName: "Squid",
	description:
		"An ancient cephalopod that subdues minds and siphons life from its captives. Coastal mystics seek its wisdom in dreams; some wake speaking with its voice.",
	portrait: "enemies/ocean/the_elder_squid.png",
	rank: "boss",
	threat: 24,
	attributes: {
		strength: 18,
		dexterity: 15,
		constitution: 18,
		intelligence: 25,
		wisdom: 22,
		charisma: 18,
	},
	combat: {
		hitDie: "1d12",
		armourClass: 17,
		initiative: 14,
		damageAffinities: {
			resistances: ["cold"],
			immunities: [],
			vulnerabilities: [],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Tentacle Strike",
			icon: "skills/common/tentacle_wrap.png",
			attackAttribute: "strength",
			damage: {
				dice: "2d6",
				type: "crushing",
				damageClass: "physical",
				attribute: "strength",
			},
		},
		skillIds: ["cursed_ink", "tentacle_wrap", "psychic_assault", "devour_mind"],
		featIds: [],
		tactic: "caster",
	},
	proficiencies: {
		savingThrows: ["constitution", "intelligence", "wisdom"],
	},
	encounter: {
		zone: "ocean",
		weight: 1,
	},
	tags: [],
});
