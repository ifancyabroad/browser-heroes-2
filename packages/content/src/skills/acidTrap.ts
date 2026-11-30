import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_trap",
	name: "Acid Trap",
	description:
		"Deal piercing and acid damage to the enemy. A failed Dexterity saving throw also stuns them, followed by a Constitution saving throw against acid vulnerability.",
	icon: "skills/thief/acid_trap.png",
	pool: "thief",
	kind: "technique",
	category: "debuff",
	rarity: "epic",
	maxUses: 2,
	effects: [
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
						damageType: "piercing",
						damageClass: "physical",
						dice: "2d8",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "acid",
						damageClass: "other",
						dice: "2d8",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "stunned",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "savingThrow",
						target: "enemy",
						check: {
							attribute: "constitution",
							dc: { attribute: "dexterity" },
						},
						effects: [
							{
								effect: {
									type: "modifyDamageAffinity",
									target: "enemy",
									affinity: "vulnerability",
									operation: "add",
									damageType: "acid",
									duration: { unit: "battles", value: 1 },
								},
								onSuccess: "noEffect",
							},
						],
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
