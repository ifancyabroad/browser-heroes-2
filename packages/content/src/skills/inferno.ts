import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "inferno",
	name: "Inferno",
	description:
		"Deal fire damage to the enemy. After a failed Dexterity saving throw, a failed Constitution saving throw also makes them vulnerable to fire damage.",
	icon: "skills/common/inferno.png",
	pool: "common",
	kind: "spell",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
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
						type: "damage",
						target: "enemy",
						damageType: "fire",
						damageClass: "magical",
						dice: "8d6",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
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
									damageType: "fire",
									duration: { unit: "turns", value: 3 },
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
