import { buildWeapon } from "../../builders/buildWeapon";

export default buildWeapon({
	id: "bloodletter",
	name: "Bloodletter",
	description:
		"Bloodletter is a sinister dagger with a jagged, crimson blade that gleams ominously. Designed for stealthy strikes, it opens deep, bleeding wounds, with its deadliest cuts defying even restorative magic. Favored by assassins, this weapon embodies the art of death and the thirst for blood in battle.",
	icon: "items/weapons/daggers/Dagger_46.png",
	price: 2600,
	rarity: "legendary",
	type: "weapon",
	weaponType: "dagger",
	handedness: "oneHanded",
	attackRange: "melee",
	damage: {
		dice: "1d4+4",
		type: "piercing",
		damageClass: "physical",
		attribute: "dexterity",
	},
	modifiers: [
		{
			type: "modifyStat",
			stat: "criticalRangeBonus",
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
								type: "damageOverTime",
								target: "enemy",
								damageType: "slashing",
								damageClass: "physical",
								dice: "4d4",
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
					type: "modifyHealing",
					target: "enemy",
					multiplier: 0,
					duration: { unit: "turns", value: 3 },
				},
			],
		},
	],
	tags: [],
});
