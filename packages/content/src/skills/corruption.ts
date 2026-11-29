import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "corruption",
	name: "Corruption",
	description:
		"Make the enemy vulnerable to necrotic damage and deal necrotic damage over time, each requiring a separate failed Constitution saving throw.",
	icon: "skills/warlock/corruption.png",
	pool: "warlock",
	kind: "spell",
	category: "debuff",
	rarity: "rare",
	maxUses: 3,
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
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "1d4",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
