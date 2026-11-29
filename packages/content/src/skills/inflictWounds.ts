import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "inflict_wounds",
	name: "Inflict Wounds",
	description:
		"Deal necrotic damage to the enemy. A failed Constitution saving throw also causes necrotic damage over time.",
	icon: "skills/occultist/inflict_wounds.png",
	pool: "occultist",
	kind: "spell",
	category: "damage",
	rarity: "common",
	maxUses: 6,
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
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						attackRange: "melee",
						dice: "1d10",
						attribute: "wisdom",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "damageOverTime",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "1d6",
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
