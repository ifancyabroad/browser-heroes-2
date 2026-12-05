import { buildWeapon } from "../../builders/buildWeapon";

export default buildWeapon({
	id: "naalvads_bonecrusher",
	name: "Naalvad's Bonecrusher",
	description:
		"Naalvad's colossal warhammer pulverizes armour and bone alike, leaving shattered foes exposed to every crushing blow that follows.",
	icon: "items/weapons/hammers/Hammer_v2_20.png",
	price: 5400,
	rarity: "legendary",
	type: "weapon",
	weaponType: "warhammer",
	handedness: "twoHanded",
	attackRange: "melee",
	damage: {
		dice: "1d10+5",
		type: "crushing",
		damageClass: "physical",
		attribute: "strength",
	},
	modifiers: [
		{
			type: "modifyStat",
			stat: "strength",
			value: 4,
		},
	],
	attackRiders: [
		{
			timing: "onHit",
			effects: [
				{
					type: "savingThrow",
					target: "enemy",
					check: {
						attribute: "constitution",
						dc: {
							base: 18,
							includeProficiency: false,
							bonus: 0,
						},
					},
					effects: [
						{
							effect: {
								type: "modifyStat",
								target: "enemy",
								stat: "armourClass",
								value: -6,
								duration: { unit: "turns", value: 3 },
							},
						},
					],
				},
			],
		},
		{
			timing: "onCrit",
			effects: [
				{
					type: "savingThrow",
					target: "enemy",
					check: {
						attribute: "constitution",
						dc: {
							base: 18,
							includeProficiency: false,
							bonus: 0,
						},
					},
					effects: [
						{
							effect: {
								type: "modifyDamageAffinity",
								target: "enemy",
								affinity: "vulnerability",
								operation: "add",
								damageType: "crushing",
								duration: { unit: "turns", value: 3 },
							},
						},
					],
				},
			],
		},
	],
	tags: [],
});
