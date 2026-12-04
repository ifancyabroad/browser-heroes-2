import { describe, expect, it } from "vitest";
import { itemRarities } from "@app/content";
import { createInitialRngState } from "../../core/rng";
import { ITEM_RARITY_WEIGHTS_BY_LOOT_TIER } from "./itemGenerationWeights";
import { selectItemRarity } from "./selectItemRarity";

describe("selectItemRarity", () => {
	it("caps tiers above the highest authored tier", () => {
		const highestTier = ITEM_RARITY_WEIGHTS_BY_LOOT_TIER.length;
		const input = {
			lootTier: highestTier,
			availableRarities: new Set(itemRarities),
			rngState: createInitialRngState("ghost"),
		};

		expect(selectItemRarity({ ...input, lootTier: highestTier + 1 })).toEqual(
			selectItemRarity(input),
		);
	});

	it("selects only from available rarities", () => {
		const highestTier = ITEM_RARITY_WEIGHTS_BY_LOOT_TIER.length;
		const weights = ITEM_RARITY_WEIGHTS_BY_LOOT_TIER[highestTier - 1];
		const availableRarity = itemRarities.find((rarity) => weights[rarity] > 0)!;

		const result = selectItemRarity({
			lootTier: highestTier,
			availableRarities: new Set([availableRarity]),
			rngState: createInitialRngState("ghost"),
		});

		expect(result.value).toBe(availableRarity);
	});
});
