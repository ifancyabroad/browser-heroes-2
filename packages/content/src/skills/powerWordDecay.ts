import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "power_word_decay",
	name: "Power Word: Decay",
	description:
		"Make the enemy vulnerable to necrotic damage and deal necrotic damage over time, each requiring a separate failed Constitution saving throw.",
	icon: "skills/common/power_word_decay.png",
	pool: "common",
	kind: "spell",
	category: "debuff",
	rarity: "epic",
	maxUses: 3,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "modifyDamageAffinity",
						target: "enemy",
						affinity: "vulnerability",
						operation: "add",
						damageType: "necrotic",
						duration: { unit: "battles", value: 1 },
					},
					onSuccess: "noEffect",
				},
			],
		},
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "constitution",
				dc: { attribute: "wisdom" },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "2d4",
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
