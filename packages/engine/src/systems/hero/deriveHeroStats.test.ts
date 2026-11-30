import {
	CLASSES_BY_ID,
	FEATS_BY_ID,
	itemAffixSchema,
	featSchema,
	type ClassId,
} from "@app/content";
import { afterEach, describe, expect, it } from "vitest";

import { createInitialRunState } from "../../state/createInitialRunState";
import { createTestRunState } from "../../test/createTestRunState";
import { deriveHeroStats } from "./deriveHeroStats";

const originalModifiers = FEATS_BY_ID.berserker.modifiers;

afterEach(() => {
	FEATS_BY_ID.berserker.modifiers = originalModifiers;
});

describe("deriveHeroStats", () => {
	it.each(["criticalHitImmunity", "stunImmunity", "silenceImmunity"] as const)(
		"derives %s from overlapping affix and feat sources",
		(trait) => {
			const affix = itemAffixSchema.parse({
				id: "test-trait",
				name: "of Immunity",
				position: "suffix",
				rarity: "rare",
				modifiers: [{ type: "grantTrait", trait: trait }],
			});
			const feat = featSchema.parse({ ...FEATS_BY_ID.berserker, modifiers: affix.modifiers });
			FEATS_BY_ID.berserker.modifiers = feat.modifiers;
			const { hero } = createTestRunState();
			hero.featIds = ["berserker"];
			hero.equipment.feet = {
				type: "generated",
				instanceId: "protected-boots",
				item: {
					type: "armour",
					id: "protected-boots",
					name: "Protected Boots",
					icon: "test.png",
					price: 1,
					rarity: "rare",
					slot: "boots",
					tags: [],
					modifiers: affix.modifiers,
				},
			};
			const derived = deriveHeroStats(hero).combatStats.traits;
			expect(derived).toHaveLength(1);
			expect(derived[0].contributions.map(({ source }) => source.type)).toEqual([
				"item",
				"feat",
			]);
			expect(derived[0].trait).toBe(trait);
			hero.equipment.feet = null;
			expect(deriveHeroStats(hero).combatStats.traits.map(({ trait }) => trait)).toEqual([
				trait,
			]);
			hero.featIds = [];
			expect(deriveHeroStats(hero).combatStats.traits).toEqual([]);
		},
	);

	it("includes Constitution in base HP and exposes named HP bonuses separately", () => {
		const { hero } = createTestRunState();
		hero.level = 5;
		hero.attributes.constitution = 16;
		hero.maxHp = 50;
		hero.currentHp = 100;
		hero.featIds = ["jack_of_all_trades", "juggernaut"];

		const stats = deriveHeroStats(hero);

		expect(stats.health).toEqual({
			baseMaxHp: 55,
			maxHp: 80,
			currentHp: 80,
		});
		expect(stats.combatStats.maxHpBonus.contributions).toMatchObject([
			{ source: { sourceName: "Juggernaut" }, modifierValue: 25 },
		]);
	});

	it.each(Object.keys(CLASSES_BY_ID) as ClassId[])(
		"starts %s at 10 independently of Dexterity and level",
		(classId) => {
			const { state } = createInitialRunState({
				runId: "initiative",
				seed: "initiative",
				heroName: "Test",
				classId,
			});
			state.hero.level = 20;
			state.hero.attributes.dexterity = 30;

			expect(deriveHeroStats(state.hero).combatStats.initiative.value).toBe(10);
		},
	);

	it("collects equipment Initiative into hero stats", () => {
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

		const derived = deriveHeroStats(state.hero).combatStats.initiative;

		expect(derived).toMatchObject({ baseValue: 10, value: 13 });
		expect(derived.contributions).toHaveLength(1);
	});
});
