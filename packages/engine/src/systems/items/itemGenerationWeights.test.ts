import { itemRarities } from "@app/content";
import { describe, expect, it } from "vitest";

import { ITEM_RARITY_WEIGHTS_BY_LOOT_TIER } from "./itemGenerationWeights";

describe("loot tier weights", () => {
	it("authors valid distributions that never reduce the chance of higher rarities", () => {
		for (const [index, weights] of ITEM_RARITY_WEIGHTS_BY_LOOT_TIER.entries()) {
			expect(Object.values(weights).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1);
			expect(Object.values(weights).every((weight) => weight >= 0)).toBe(true);

			if (index === 0) {
				continue;
			}

			const previous = ITEM_RARITY_WEIGHTS_BY_LOOT_TIER[index - 1];

			for (let rarity = 1; rarity < itemRarities.length; rarity += 1) {
				const higherRarities = itemRarities.slice(rarity);
				const chance = higherRarities.reduce((sum, key) => sum + weights[key], 0);
				const previousChance = higherRarities.reduce((sum, key) => sum + previous[key], 0);

				expect(chance + Number.EPSILON).toBeGreaterThanOrEqual(previousChance);
			}
		}
	});
});
