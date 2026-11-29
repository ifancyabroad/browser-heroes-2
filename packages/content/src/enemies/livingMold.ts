import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "living_mold",
	name: "Living Mold",
	shortName: "Mold",
	description:
		"A creeping mass of hungry fungus that feeds on the forest’s decay. It has little patience for things that are still alive.",
	portrait: "enemies/forest/living_mold.png",
	rank: "normal",
	threat: 7,
	attributes: {
		strength: 12,
		dexterity: 8,
		constitution: 14,
		intelligence: 5,
		wisdom: 10,
		charisma: 5,
	},
	combat: {
		hitDie: "1d8",
		armourClass: 9,
		initiative: 6,
		damageAffinities: {
			resistances: [],
			immunities: [],
			vulnerabilities: ["fire"],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Bite",
			icon: "skills/common/bite.png",
			attackAttribute: "strength",
			damage: {
				dice: "1d6",
				type: "acid",
				damageClass: "other",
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
		skillIds: ["regeneration"],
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
