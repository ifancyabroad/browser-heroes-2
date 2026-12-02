import { describe, expect, it } from "vitest";
import { createTestTownState } from "../test/createTestRunState";
import { selectTownView } from "./selectTownView";
import { deriveHeroStats } from "../systems/hero/deriveHeroStats";
import { calculateConsumableCost } from "../systems/town/townPricing";
import { CONSUMABLES_BY_ID } from "@app/content";

describe("selectTownView", () => {
	it("prevents potion purchases when full even when they are affordable", () => {
		const state = createTestTownState();
		state.hero.consumables.healingPotion = 3;
		state.gold = 1000;
		expect(selectTownView(state)).toMatchObject({
			consumables: { healingPotion: { canAfford: true, canBuy: false } },
		});
	});

	it.each([
		[2, 2],
		[9, 9],
		[10, 10],
		[11, 1],
		[100, 10],
		[101, 1],
		[110, 10],
	])("projects battle %i as zone battle %i", (battleNumber, zoneBattleNumber) => {
		const state = createTestTownState();
		state.battleNumber = battleNumber;
		state.zoneNumber = Math.ceil(battleNumber / 10);
		state.endlessCycle = Math.floor((battleNumber - 1) / 100);

		expect(selectTownView(state)).toMatchObject({
			battleNumber,
			zoneBattleNumber,
			battlesPerZone: 10,
		});
	});

	it.each([
		{ quantity: 0, canAfford: false, canBuy: false },
		{ quantity: 0, canAfford: true, canBuy: true },
		{ quantity: 3, canAfford: true, canBuy: false },
	])(
		"projects town availability with $quantity potions and affordability $canAfford",
		({ quantity, canAfford, canBuy }) => {
			const state = createTestTownState();
			state.hero.consumables.healingPotion = quantity;
			const price = calculateConsumableCost(
				"healingPotion",
				deriveHeroStats(state.hero).effectiveAttributes.charisma,
				state.zoneNumber,
			);
			state.gold = canAfford ? price : price - 1;
			expect(selectTownView(state)!.consumables.healingPotion).toEqual({
				name: "Healing Potion",
				quantity,
				maxCarry: 3,
				price,
				canAfford,
				canBuy,
			});
		},
	);

	it.each(["explosivePotion", "speedPotion"] as const)(
		"projects the price and carrying limit for %s",
		(consumableType) => {
			const state = createTestTownState();
			const { name, maxCarry } = CONSUMABLES_BY_ID[consumableType];
			const price = calculateConsumableCost(
				consumableType,
				deriveHeroStats(state.hero).effectiveAttributes.charisma,
				state.zoneNumber,
			);
			state.gold = price;
			expect(selectTownView(state)!.consumables[consumableType]).toEqual({
				name,
				quantity: 0,
				maxCarry,
				price,
				canAfford: true,
				canBuy: true,
			});
			state.hero.consumables[consumableType] = maxCarry;
			expect(selectTownView(state)!.consumables[consumableType].canBuy).toBe(false);
		},
	);
});
