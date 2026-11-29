import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "crushing_fist",
	name: "Crushing Fist",
	description:
		"Deal crushing damage to the enemy. A failed Strength saving throw also stuns them.",
	icon: "skills/warlock/crushing_fist.png",
	pool: "warlock",
	kind: "spell",
	category: "damage",
	rarity: "rare",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "crushing",
						damageClass: "magical",
						dice: "4d8",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "strength",
				dc: { attribute: "intelligence" },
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
	tags: [],
});
