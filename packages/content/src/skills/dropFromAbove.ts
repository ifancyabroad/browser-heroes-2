import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "drop_from_above",
	name: "Drop from Above",
	description:
		"Deal crushing damage to the enemy. A failed Dexterity saving throw also stuns them.",
	icon: "skills/common/drop_from_above.png",
	pool: "common",
	kind: "technique",
	category: "damage",
	rarity: "rare",
	maxUses: 1,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "dexterity",
				dc: { attribute: "strength" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "crushing",
						damageClass: "physical",
						attackRange: "melee",
						dice: "6d8",
					},
					onSuccess: "halfDamage",
				},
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
