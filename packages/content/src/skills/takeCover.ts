import { buildSkill } from "../builders/buildSkill";

export default buildSkill({
	id: "take_cover",
	name: "Take Cover",
	description: "Increase your Armour Class.",
	icon: "skills/unique/take_cover.png",
	pool: "unique",
	kind: "technique",
	category: "defensive",
	rarity: "rare",
	maxUses: 1,
	effects: [
		{
			type: "modifyStat",
			target: "self",
			stat: "armourClass",
			value: 6,
			duration: { unit: "turns", value: 6 },
		},
	],
	tags: [],
});
