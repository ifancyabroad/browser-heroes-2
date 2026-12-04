export const REWARD_CONFIG = {
	baseGold: 5,
	baseExperience: 20,
	goldMultiplierPerStreak: 0.25,
	maxGoldMultiplier: 3,
} as const;

export const GHOST_LOOT_TIER_BONUSES = [
	{ kills: 0, bonus: 0 },
	{ kills: 1, bonus: 3 },
	{ kills: 2, bonus: 6 },
	{ kills: 3, bonus: 9 },
	{ kills: 4, bonus: 12 },
	{ kills: 8, bonus: 15 },
	{ kills: 16, bonus: 19 },
] as const;
