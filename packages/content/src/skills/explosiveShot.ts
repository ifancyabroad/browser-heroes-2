import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "explosive_shot",
	name: "Explosive Shot",
	description:
		"Make a weapon attack, then deal crushing damage even if it misses. A failed Dexterity saving throw against the explosion also causes fire damage over time.",
	icon: "skills/unique/explosive_shot.png",
	pool: "unique",
	kind: "weaponAttack",
	category: "damage",
	rarity: "rare",
	maxUses: 2,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 1,
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "dexterity" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "crushing",
						damageClass: "physical",
						attackRange: "ranged",
						dice: "6d6",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "fire",
						damageClass: "other",
						dice: "2d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
