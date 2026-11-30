import { ENEMIES_BY_ID, FEATS_BY_ID } from "@app/content";
import { afterEach, describe, expect, it } from "vitest";

import { createEnemyCombatant } from "./createEnemyCombatant";
import { hasTrait } from "./hasTrait";

const originalModifiers = FEATS_BY_ID.berserker.modifiers;

afterEach(() => {
	FEATS_BY_ID.berserker.modifiers = originalModifiers;
});

describe("createEnemyCombatant", () => {
	it("derives traits granted by enemy feats", () => {
		FEATS_BY_ID.berserker.modifiers = [{ type: "grantTrait", trait: "criticalHitImmunity" }];
		const definition = Object.values(ENEMIES_BY_ID)[0];
		const enemy = {
			...definition,
			combat: { ...definition.combat, featIds: ["berserker" as const] },
		};

		expect(hasTrait(createEnemyCombatant(enemy, "test", 1), "criticalHitImmunity")).toBe(true);
	});

	it("preserves the full identity and authored short name separately", () => {
		const definition = Object.values(ENEMIES_BY_ID)[0];
		const enemy = { ...definition, name: "Goblin Chieftain Rotfang", shortName: "Rotfang" };

		expect(createEnemyCombatant(enemy, "test", 1)).toMatchObject({
			name: "Goblin Chieftain Rotfang",
			shortName: "Rotfang",
		});
	});

	it("uses authored enemy Initiative without level or endless scaling", () => {
		const definition = Object.values(ENEMIES_BY_ID)[0];
		const enemy = { ...definition, combat: { ...definition.combat, initiative: 15 } };

		expect(createEnemyCombatant(enemy, "test", 20, 3).combatStats.initiative).toBe(15);
	});
});
