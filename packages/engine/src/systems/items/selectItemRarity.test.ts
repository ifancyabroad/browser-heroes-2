import { describe, expect, it } from "vitest";
import { createInitialRngState } from "../../core/rng";
import { selectItemRarity } from "./selectItemRarity";

describe("selectItemRarity", () => {
	it.each([20, 100])(
		"caps tier %i at the highest authored weights and filters unavailable rarities",
		(lootTier) => {
			const result = selectItemRarity({
				lootTier,
				availableRarities: new Set(["common", "uncommon", "rare", "epic"]),
				rngState: createInitialRngState("ghost"),
			});

			expect(result.value).toBe("epic");
		},
	);
});
