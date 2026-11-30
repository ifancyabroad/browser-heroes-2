import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_rain",
	name: "Acid Rain",
	description:
		"Deal acid damage to the enemy. A failed Dexterity saving throw also reduces their Armour Class.",
	icon: "skills/wizard/acid_rain.png",
	pool: "wizard",
	kind: "spell",
	category: "damage",
	rarity: "common",
	maxUses: 10,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "armourClass",
						value: -4,
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "acid",
						damageClass: "magical",
						dice: "2d6",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
	],
	tags: [],
});
