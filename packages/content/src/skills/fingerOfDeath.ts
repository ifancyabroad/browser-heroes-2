import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "finger_of_death",
	name: "Finger of Death",
	description:
		"Deal necrotic damage to the enemy. A failed Constitution saving throw also reduces their physical damage dealt.",
	icon: "skills/warlock/finger_of_death.png",
	pool: "warlock",
	kind: "spell",
	category: "damage",
	rarity: "epic",
	maxUses: 2,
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
						type: "damage",
						target: "enemy",
						damageType: "necrotic",
						damageClass: "magical",
						dice: "6d10",
						attribute: "intelligence",
					},
					onSuccess: "halfDamage",
				},
				{
					effect: {
						type: "modifyDamage",
						target: "enemy",
						damageClass: "physical",
						operation: "multiply",
						value: 0.5,
						duration: { unit: "turns", value: 4 },
					},
					onSuccess: "noEffect",
				},
			],
		},
	],
	tags: [],
});
