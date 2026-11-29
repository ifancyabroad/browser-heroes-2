import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "call_lightning",
	name: "Call Lightning",
	description:
		"Deal lightning damage to the enemy. A failed Dexterity saving throw also causes lightning damage over time.",
	icon: "skills/occultist/call_lightning.png",
	pool: "occultist",
	kind: "spell",
	category: "damage",
	rarity: "rare",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "lightning",
						damageClass: "magical",
						dice: "4d8",
						attribute: "wisdom",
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
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "lightning",
						damageClass: "magical",
						dice: "1d8",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
