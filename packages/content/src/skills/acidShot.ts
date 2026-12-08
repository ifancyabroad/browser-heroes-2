import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "acid_shot",
	name: "Acid Shot",
	description: "Make a weapon attack that deals additional acid damage on hit.",
	icon: "skills/common/acid_shot.png",
	pool: "common",
	kind: "weaponAttack",
	category: "damage",
	rarity: "common",
	maxUses: 4,
	effects: [
		{
			type: "weaponAttack",
			target: "enemy",
			multiplier: 1,
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{
							type: "damage",
							target: "enemy",
							damageType: "acid",
							damageClass: "other",
							dice: "1d4",
						},
					],
				},
			],
		},
	],
	tags: [],
});
