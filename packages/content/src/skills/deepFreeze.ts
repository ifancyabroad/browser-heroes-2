import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "deep_freeze",
	name: "Deep Freeze",
	description:
		"Deal cold damage to the enemy. A failed Constitution saving throw also stuns them.",
	icon: "skills/wizard/deep_freeze.png",
	pool: "wizard",
	kind: "spell",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "cold",
						damageClass: "magical",
						dice: "6d8",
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
				attribute: "constitution",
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
