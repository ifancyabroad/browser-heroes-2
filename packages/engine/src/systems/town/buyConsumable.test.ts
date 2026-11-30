import { consumableIds } from "@app/content";
import { describe, expect, it } from "vitest";
import { applyAction } from "../../actions";
import { validateAction } from "../../actions/validateAction";
import { selectTownView } from "../../selectors/selectTownView";
import { selectAvailableActions } from "../../selectors/selectAvailableActions";
import { createTestTownState, modifyTestRunState } from "../../test/createTestRunState";

describe("buyConsumable", () => {
	it.each(consumableIds)(
		"displays, offers, and charges the same %s price in later zones",
		(id) => {
			const state = createTestTownState();
			state.battleNumber = 101;
			state.zoneNumber = 11;
			state.endlessCycle = 1;
			state.hero.consumables[id] = 0;
			const price = selectTownView(state)!.consumables[id].price;
			state.gold = price;
			const action = { type: "BUY_CONSUMABLE", consumableType: id, quantity: 1 } as const;
			expect(selectTownView(state)!.consumables[id].canBuy).toBe(true);
			expect(selectAvailableActions(state)).toContainEqual(action);
			const result = applyAction(state, action);
			expect(result.ok).toBe(true);
			expect(result.state.gold).toBe(0);
			expect(result.state.hero.consumables[id]).toBe(1);
			expect(result.events).toContainEqual({
				type: "CONSUMABLE_BOUGHT",
				consumableType: id,
				quantity: 1,
				cost: price,
				remainingQuantity: 1,
			});
		},
	);
	it("requires an explicit purchase quantity", () => {
		expect(validateAction({ type: "BUY_CONSUMABLE", consumableType: "healingPotion" }).ok).toBe(
			false,
		);
	});
	it.each([0, -1, 1.5, NaN, Infinity])("rejects invalid quantity %s", (quantity) => {
		const state = createTestTownState();
		const action = {
			type: "BUY_CONSUMABLE" as const,
			consumableType: "healingPotion" as const,
			quantity,
		};
		expect(validateAction(action).ok).toBe(false);
		expect(applyAction(state, action)).toMatchObject({
			ok: false,
			error: "INVALID_ACTION",
			state,
		});
	});

	it("rejects a batch exceeding capacity without changing state", () => {
		const state = createTestTownState();
		state.hero.consumables.healingPotion = 2;
		state.gold = 1000;
		expect(
			applyAction(state, {
				type: "BUY_CONSUMABLE",
				consumableType: "healingPotion",
				quantity: 2,
			}),
		).toMatchObject({ ok: false, error: "CONSUMABLES_FULL", state });
	});

	it("rejects an unaffordable refill even when one potion is affordable", () => {
		const state = createTestTownState();
		state.hero.consumables.healingPotion = 0;
		state.gold = selectTownView(state)!.consumables.healingPotion.price;
		expect(selectTownView(state)).toMatchObject({
			consumables: { healingPotion: { canBuy: true } },
		});
		expect(
			applyAction(state, {
				type: "BUY_CONSUMABLE",
				consumableType: "healingPotion",
				quantity: 3,
			}),
		).toMatchObject({ ok: false, error: "NOT_ENOUGH_GOLD", state });
	});
	it("charges gold and adds one potion", () => {
		const state = modifyTestRunState(createTestTownState(), (draft) => {
			draft.hero.consumables.healingPotion = 1;
			draft.gold = selectTownView(draft)!.consumables.healingPotion.price;
		});

		const result = applyAction(state, {
			type: "BUY_CONSUMABLE",
			consumableType: "healingPotion",
			quantity: 1,
		});

		expect(result.ok).toBe(true);
		expect(result.state.gold).toBeLessThan(state.gold);
		expect(result.state.hero.consumables.healingPotion).toBe(2);
		expect(result.events).toContainEqual(
			expect.objectContaining({
				type: "CONSUMABLE_BOUGHT",
				consumableType: "healingPotion",
				quantity: 1,
				remainingQuantity: 2,
			}),
		);
	});

	it("rejects buying at the inventory limit", () => {
		const state = modifyTestRunState(createTestTownState(), (draft) => {
			draft.gold = 100;
			draft.hero.consumables.healingPotion = 3;
		});

		expect(
			applyAction(state, {
				type: "BUY_CONSUMABLE",
				consumableType: "healingPotion",
				quantity: 1,
			}),
		).toMatchObject({ ok: false, error: "CONSUMABLES_FULL", state });
	});

	it("rejects buying without enough gold", () => {
		const state = modifyTestRunState(createTestTownState(), (draft) => {
			draft.gold = 0;
			draft.hero.consumables.healingPotion = 0;
		});

		expect(
			applyAction(state, {
				type: "BUY_CONSUMABLE",
				consumableType: "healingPotion",
				quantity: 1,
			}),
		).toMatchObject({ ok: false, error: "NOT_ENOUGH_GOLD", state });
	});

	it.each(consumableIds)(
		"buys a full %s batch at the displayed unit price and rejects overflow",
		(id) => {
			const state = createTestTownState();
			state.hero.consumables[id] = 0;
			const { price, maxCarry } = selectTownView(state)!.consumables[id];
			const cost = price * maxCarry;
			state.gold = cost + 1;
			const buy = { type: "BUY_CONSUMABLE", consumableType: id, quantity: maxCarry } as const;
			const result = applyAction(state, buy);
			expect(result.ok).toBe(true);
			expect(result.state.gold).toBe(1);
			expect(result.state.hero.consumables[id]).toBe(maxCarry);
			expect(result.events).toContainEqual({
				type: "CONSUMABLE_BOUGHT",
				consumableType: id,
				quantity: maxCarry,
				cost,
				remainingQuantity: maxCarry,
			});
			expect(applyAction(result.state, { ...buy, quantity: 1 })).toMatchObject({
				ok: false,
				error: "CONSUMABLES_FULL",
				state: result.state,
			});
		},
	);
});
