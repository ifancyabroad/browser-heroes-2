import { buildWeapon } from "../../builders/buildWeapon";

export default buildWeapon({
	id: "rat_gods_decapitator",
	name: "Rat God's Decapitator",
	description:
		"A brutal executioner's axe sacred to the Rat God. Its jagged edge tears open mortal wounds and leaves survivors exposed to further slaughter.",
	icon: "items/weapons/axes/Axe_v2_51.png",
	price: 5000,
	rarity: "legendary",
	type: "weapon",
	weaponType: "battleaxe",
	handedness: "twoHanded",
	attackRange: "melee",
	damage: {
		dice: "1d10+5",
		type: "slashing",
		damageClass: "physical",
		attribute: "strength",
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
								type: "damageOverTime",
								target: "enemy",
								damageType: "slashing",
								damageClass: "physical",
								dice: "3d4",
								duration: { unit: "turns", value: 3 },
							},
						},
						{
							effect: {
								type: "modifyDamageAffinity",
								target: "enemy",
								affinity: "vulnerability",
								operation: "add",
								damageType: "slashing",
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
