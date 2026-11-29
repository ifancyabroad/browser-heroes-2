import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "frost_breath",
	name: "Frost Breath",
	description:
		"Deal cold damage to the enemy. A failed Constitution saving throw also reduces their Initiative.",
	icon: "skills/common/frost_breath.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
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
						damageType: "cold",
						damageClass: "other",
						dice: "12d6",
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
						type: "modifyStat",
						target: "enemy",
						stat: "initiative",
						value: -4,
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
