import { describe, expect, it } from "vitest";

import { getGhostLootTier } from "./getGhostLootTier";

describe("getGhostLootTier", () => {
	it.each([
		[0, 4],
		[1, 7],
		[2, 10],
		[3, 13],
		[4, 16],
		[7, 16],
		[8, 19],
		[15, 19],
		[16, 23],
		[100, 23],
	])("uses the last reached milestone at %i kills", (kills, tier) => {
		expect(getGhostLootTier(4, kills)).toBe(tier);
	});

	it("adds kill bonuses directly to the cumulative zone", () => {
		expect(getGhostLootTier(10, 0)).toBe(10);
		expect(getGhostLootTier(12, 0)).toBe(12);
		expect(getGhostLootTier(12, 1)).toBe(15);
		expect(getGhostLootTier(100, 0)).toBe(100);
		expect(getGhostLootTier(100, 1)).toBe(103);
		expect(getGhostLootTier(2, 16)).toBe(21);
	});
});
