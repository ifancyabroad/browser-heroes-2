import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "demonic_pact",
	name: "Demonic Pact",
	description:
		"Gain advantage on attack rolls, expand your critical hit range, and increase your critical hit damage dice multiplier, but take slashing damage over time.",
	icon: "skills/common/demonic_pact.png",
	pool: "common",
	kind: "spell",
	category: "buff",
	rarity: "epic",
	maxUses: 1,
	effects: [
		{
			type: "modifyRoll",
			target: "self",
			roll: "attack",
			mode: "advantage",
			duration: { unit: "turns", value: 6 },
		},
		{
			type: "modifyStat",
			target: "self",
			stat: "criticalRangeBonus",
			value: 4,
			duration: { unit: "turns", value: 6 },
		},
		{
			type: "modifyStat",
			target: "self",
			stat: "criticalDiceMultiplierBonus",
			value: 2,
			duration: { unit: "turns", value: 6 },
		},
		{
			type: "damageOverTime",
			target: "self",
			damageType: "slashing",
			damageClass: "physical",
			dice: "2d6",
			duration: { unit: "turns", value: 4 },
		},
	],
	tags: [],
});
