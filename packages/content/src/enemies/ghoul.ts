import { buildEnemy } from "../builders/buildEnemy";

export default buildEnemy({
	id: "ghoul",
	name: "Ghoul",
	shortName: "Ghoul",
	description:
		"An undead scavenger whose claws can leave living prey helpless. Hillfolk weigh down fresh graves with stones to keep it from feeding.",
	portrait: "enemies/hills/ghoul.png",
	rank: "normal",
	threat: 10,
	attributes: {
		strength: 13,
		dexterity: 15,
		constitution: 10,
		intelligence: 7,
		wisdom: 10,
		charisma: 6,
	},
	combat: {
		hitDie: "1d8",
		armourClass: 12,
		initiative: 10,
		damageAffinities: {
			resistances: [],
			immunities: ["poison"],
			vulnerabilities: [],
		},
		basicAttack: {
			attackRange: "melee",
			name: "Claws",
			icon: "skills/common/claw_strike.png",
			attackAttribute: "dexterity",
			damage: {
				dice: "1d6",
				type: "slashing",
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
										type: "applyStatus",
										target: "enemy",
										statusId: "stunned",
										duration: { unit: "turns", value: 1 },
									},
									onSuccess: "noEffect",
								},
							],
						},
					],
				},
			],
		},
		skillIds: [],
		featIds: [],
		tactic: "default",
	},
	proficiencies: {
		savingThrows: [],
	},
	encounter: {
		zone: "hills",
		weight: 1,
	},
	tags: [],
});
