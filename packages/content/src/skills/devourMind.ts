import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "devour_mind",
	name: "Devour Mind",
	description:
		"Deal necrotic damage to the enemy and restore your HP with a separate healing roll. A failed Intelligence saving throw also silences them.",
	icon: "skills/unique/devour_mind.png",
	pool: "unique",
	kind: "spell",
	category: "heal",
	rarity: "epic",
	maxUses: 2,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "intelligence",
				dc: { attribute: "intelligence" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "6d8",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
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
			],
		},
		{
			type: "heal",
			target: "self",
			dice: "4d8",
			attribute: "intelligence",
		},
	],
	tags: [],
});
