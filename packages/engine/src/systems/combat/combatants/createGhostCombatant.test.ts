import { FEATS_BY_ID } from "@app/content";
import { afterEach, describe, expect, it } from "vitest";

import { createTestRunState } from "../../../test/createTestRunState";
import { createGhostCombatant } from "./createGhostCombatant";
import { createPlayerCombatant } from "./createPlayerCombatant";
import { hasTrait } from "./hasTrait";

const originalModifiers = FEATS_BY_ID.berserker.modifiers;

afterEach(() => {
	FEATS_BY_ID.berserker.modifiers = originalModifiers;
});

describe("createGhostCombatant", () => {
	it("derives traits granted by the snapshot hero's feats", () => {
		FEATS_BY_ID.berserker.modifiers = [{ type: "grantTrait", trait: "criticalHitImmunity" }];
		const { hero } = createTestRunState();
		hero.featIds = ["berserker"];

		const ghost = createGhostCombatant(
			{
				ghostId: "ghost-test",
				hero,
				ghost: {
					username: "Test",
					kills: 0,
					source: "player",
				},
			},
			"ghost-test",
		);

		expect(hasTrait(ghost, "criticalHitImmunity")).toBe(true);
	});

	it("preserves the snapshot level and combat stats", () => {
		const state = createTestRunState();
		state.hero.equipment.feet = {
			type: "generated",
			instanceId: "test-boots",
			item: {
				type: "armour",
				id: "test-boots",
				name: "Test Boots",
				icon: "test.png",
				price: 1,
				rarity: "uncommon",
				slot: "boots",
				tags: [],
				modifiers: [{ type: "modifyStat", stat: "initiative", value: 3 }],
			},
		};

		const playerLikeCombatant = createPlayerCombatant(state.hero, "combat-id");

		const ghost = createGhostCombatant(
			{
				ghostId: "ghost-id",
				ghost: {
					username: "Ghost Owner",
					kills: 0,
					source: "player",
				},
				hero: state.hero,
			},
			"combat-id",
		);

		expect(ghost.combatStats.initiative).toBe(13);
		expect(ghost.level).toBe(state.hero.level);
		expect(ghost.name).toBe(`Fallen Warrior ${state.hero.name}`);
		expect(ghost.shortName).toBe(state.hero.name);

		expect(ghost.combatStats).toEqual(playerLikeCombatant.combatStats);
	});
});
