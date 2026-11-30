import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "face_hug",
	name: "Face Hug",
	description:
		"On a failed Dexterity saving throw, give the enemy disadvantage on attack rolls, silence them, and deal piercing damage over time.",
	icon: "skills/unique/face_hug.png",
	pool: "unique",
	kind: "technique",
	category: "debuff",
	rarity: "rare",
	maxUses: 3,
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
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "applyStatus",
						target: "enemy",
						statusId: "silenced",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "piercing",
						damageClass: "physical",
						dice: "2d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
