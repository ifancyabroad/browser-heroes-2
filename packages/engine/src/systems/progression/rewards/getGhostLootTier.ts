import { GHOST_LOOT_TIER_BONUSES } from "../constants/rewardConfig";

export function getGhostLootTier(zoneNumber: number, kills: number): number {
	let bonus = 0;

	for (const milestone of GHOST_LOOT_TIER_BONUSES) {
		if (kills < milestone.kills) {
			break;
		}

		bonus = milestone.bonus;
	}

	return zoneNumber + bonus;
}
