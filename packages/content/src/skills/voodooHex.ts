import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "voodoo_hex",
	name: "Voodoo Hex",
	description:
		"Deal necrotic damage to the enemy. A failed Wisdom saving throw also causes necrotic damage over time.",
	icon: "skills/occultist/voodoo_hex.png",
	pool: "occultist",
	kind: "spell",
	category: "damage",
	rarity: "common",
	maxUses: 4,
	effects: [
		{
			type: "savingThrow",
			target: "enemy",
			check: {
				attribute: "wisdom",
				dc: { attribute: "wisdom" },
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
						type: "damageOverTime",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "1d4",
						duration: { unit: "turns", value: 2 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
