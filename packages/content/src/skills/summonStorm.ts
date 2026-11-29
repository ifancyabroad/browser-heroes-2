import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "summon_storm",
	name: "Summon Storm",
	description:
		"Deal lightning damage to the enemy. A failed Dexterity saving throw also causes lightning damage over time.",
	icon: "skills/unique/summon_storm.png",
	pool: "unique",
	kind: "spell",
	category: "damage",
	rarity: "legendary",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "charisma" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "lightning",
						damageClass: "magical",
						dice: "6d10",
					},
					onSuccess: "halfDamage",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "charisma" },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "lightning",
						damageClass: "magical",
						dice: "2d10",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
