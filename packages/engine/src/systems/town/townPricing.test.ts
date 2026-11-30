import { describe, expect, it, vi } from "vitest";
import {
	calculateConsumableCost,
	calculateRerollCost,
	calculateRestCost,
	calculateShopLevel,
	calculateTownDiscountMultiplier,
	calculateTownItemPrice,
} from "./townPricing";

// Fixed fixtures test the formula independently of production balance values.
vi.mock("@app/content", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@app/content")>();
	return {
		...actual,
		CONSUMABLES_BY_ID: {
			...actual.CONSUMABLES_BY_ID,
			healingPotion: {
				...actual.CONSUMABLES_BY_ID.healingPotion,
				basePrice: 20,
				priceScaling: 1,
			},
			explosivePotion: {
				...actual.CONSUMABLES_BY_ID.explosivePotion,
				basePrice: 10,
				priceScaling: 0,
			},
			speedPotion: {
				...actual.CONSUMABLES_BY_ID.speedPotion,
				basePrice: 30,
				priceScaling: 0.5,
			},
			invisibilityPotion: {
				...actual.CONSUMABLES_BY_ID.invisibilityPotion,
				basePrice: 500,
				priceScaling: 2,
			},
		},
	};
});

describe("town pricing", () => {
	it("uses the cumulative zone as the shop level", () => {
		expect(calculateShopLevel(1)).toBe(1);
		expect(calculateShopLevel(11)).toBe(11);
		expect(calculateShopLevel(21)).toBe(21);
	});

	it.each([
		[10, 1],
		[12, 0.93],
		[18, 0.73],
		[30, 0.33],
		[8, 1.07],
	] as const)("calculates charisma %i discount multiplier", (charisma, expected) => {
		expect(calculateTownDiscountMultiplier(charisma)).toBe(expected);
	});

	it("applies and rounds item discounts", () => {
		expect(calculateTownItemPrice(99, 18)).toBe(72);
		expect(calculateTownItemPrice(99, 10)).toBe(99);
	});

	it("increases reroll cost with shop level and each reroll", () => {
		expect(calculateRerollCost(10, 1, 0)).toBe(10);
		expect(calculateRerollCost(10, 5, 0)).toBe(50);
		expect(calculateRerollCost(10, 5, 1)).toBe(75);
		expect(calculateRerollCost(10, 5, 2)).toBe(113);
	});

	it("continues scaling reroll cost beyond the final shop loot tier", () => {
		expect(calculateRerollCost(10, 11, 0)).toBe(110);
		expect(calculateRerollCost(18, 11, 0)).toBe(80);
	});

	it("increases rest cost with each day", () => {
		expect(calculateRestCost(10, 1)).toBe(20);
		expect(calculateRestCost(10, 2)).toBe(25);
		expect(calculateRestCost(10, 3)).toBe(31);
	});

	it.each([
		[10, 1, 20],
		[10, 3, 60],
		[10, 11, 220],
		[10, 21, 420],
		[18, 3, 44],
		[8, 1, 21],
		[30, 1, 7],
	] as const)("prices healing at charisma %i and zone %i as %i", (charisma, zone, expected) => {
		expect(calculateConsumableCost("healingPotion", charisma, zone)).toBe(expected);
	});

	it.each([0, 1, 3, 11, 21])(
		"keeps explosive prices fixed in zone %i while applying charisma",
		(zone) => {
			expect(calculateConsumableCost("explosivePotion", 10, zone)).toBe(10);
			expect(calculateConsumableCost("explosivePotion", 12, zone)).toBe(9);
			expect(calculateConsumableCost("explosivePotion", 18, zone)).toBe(7);
		},
	);

	it.each([
		["speedPotion", 10, 1, 30],
		["speedPotion", 10, 2, 45],
		["speedPotion", 10, 5, 90],
		["speedPotion", 12, 2, 42],
		["invisibilityPotion", 10, 1, 500],
		["invisibilityPotion", 10, 2, 1500],
		["invisibilityPotion", 10, 5, 4500],
	] as const)(
		"uses content scaling for %s at charisma %i and zone %i",
		(id, charisma, zone, expected) => {
			expect(calculateConsumableCost(id, charisma, zone)).toBe(expected);
		},
	);
});
