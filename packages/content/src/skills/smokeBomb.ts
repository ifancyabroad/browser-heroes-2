import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "smoke_bomb",
	name: "Smoke Bomb",
	description: "Give the enemy disadvantage on attack rolls on a failed Dexterity saving throw.",
	icon: "skills/common/smoke_bomb.png",
	pool: "common",
	kind: "technique",
	category: "debuff",
	rarity: "common",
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
						type: "modifyRoll",
						target: "enemy",
						roll: "attack",
						mode: "disadvantage",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
