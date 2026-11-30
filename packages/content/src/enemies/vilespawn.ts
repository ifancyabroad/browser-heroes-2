import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "vilespawn",
	name: "Vilespawn",
	shortName: "Vilespawn",
	description:
		"A venomous tunnel predator that overwhelms prey with sudden leaps and a bite whose poison lingers in the blood. The cultists feed it scraps to keep it away from their sleeping quarters.",
	portrait: "enemies/dungeon/vilespawn.png",
	rank: "normal",
	threat: 22,
	attributes: {
		strength: 18,
		dexterity: 14,
		constitution: 16,
		intelligence: 6,
		wisdom: 12,
		charisma: 7,
	},
	combat: {
		hitDie: "1d8",
		armourClass: 15,
		initiative: 13,
		damageAffinities: {
			resistances: [],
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
										dice: "3d4",
									},
									onSuccess: "halfDamage",
								},
							],
						},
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
										dice: "2d4",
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
		skillIds: ["leap_attack", "overpower"],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: ["strength", "constitution"],
	},
	encounter: {
		zone: "dungeon",
		weight: 1,
	},
	tags: [],
});
