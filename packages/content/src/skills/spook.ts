import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "spook",
	name: "Spook",
	description:
		"Deal necrotic damage to the enemy. A failed Wisdom saving throw also reduces their damage dealt.",
	icon: "skills/common/spook.png",
	pool: "common",
	kind: "spell",
	category: "debuff",
	rarity: "uncommon",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "charisma" },
			},
			effects: [
				{
					effect: {
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "1d6",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "modifyDamage",
						target: "enemy",
						operation: "multiply",
						value: 0.5,
						duration: { unit: "turns", value: 3 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
