import { describe, expect, it } from "vitest";

import { createTestRunState } from "../../test/createTestRunState";
import { getEnemyDefinition } from "../encounters/getEnemyDefinition";
import { createEnemyCombatant } from "./combatants/createEnemyCombatant";
import { createPlayerCombatant } from "./combatants/createPlayerCombatant";
import { createCombat } from "./createCombat";

describe("createCombat", () => {
	it("uses the supplied zone with cumulative enemy levels", () => {
		const state = createTestRunState();
		const combat = createCombat({
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			battleNumber: 101,
			zoneNumber: 11,
			zone: "forest",
			endlessCycle: 1,
		});

		expect(combat).not.toBeNull();
		expect(combat?.enemy.level).toBe(11);

		const definition = getEnemyDefinition(combat!.enemy.sourceId);
		expect(definition?.encounter.zone).toBe("forest");

		const levelOneEnemy = createEnemyCombatant(definition!, "comparison-combat", 1);
		expect(combat!.enemy.maxHp).toBeGreaterThan(levelOneEnemy.maxHp);
	});

	it("does not apply endless-cycle scaling to ghosts", () => {
		const state = createTestRunState();
		const combat = createCombat({
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			battleNumber: 101,
			zoneNumber: 11,
			zone: "forest",
			endlessCycle: 2,
			ghostEncounter: {
				ghostId: "ghost-id",
				ghost: {
					username: "Ghost Owner",
					kills: 16,
					source: "player",
				},
				hero: state.hero,
			},
		});
		const unscaledCombatant = createPlayerCombatant(state.hero, "comparison-combat");

		expect(combat?.enemy.combatStats).toEqual(unscaledCombatant.combatStats);
	});
});
