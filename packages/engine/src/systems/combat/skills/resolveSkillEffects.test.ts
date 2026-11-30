import type { Effect } from "@app/content";
import { describe, expect, it } from "vitest";

import { resolveSkillEffects } from "./resolveSkillEffects";
import { createTestCombat } from "../../../test/createTestCombat";

describe("resolveSkillEffects", () => {
	it("applies shared percentage healing after an earlier skill modifier", () => {
		const combat = createTestCombat();
		combat.enemy.currentHp = 10;
		const result = resolveSkillEffects({
			combat,
			actorSide: "enemy",
			effects: [
				{
					type: "modifyHealing",
					target: "self",
					multiplier: 2,
					duration: { unit: "turns", value: 2 },
				},
				{ type: "heal", target: "self", percent: 0.25 },
			],
			skillId: "armour",
			skillName: "Test recovery",
			rngState: { value: 7 },
		});
		expect(result.value.enemy.currentHp).toBe(60);
		expect(result.value.player).toEqual(combat.player);
		expect(result.rngState).toEqual({ value: 7 });
		expect(result.value.log).toContainEqual(
			expect.objectContaining({
				eventType: "healing_done",
				outcome: { type: "healing", targetId: combat.enemy.id, amount: 50 },
			}),
		);
	});

	it.each(["player", "enemy"] as const)(
		"resolves later damage even when earlier self-damage kills the %s user",
		(actorSide) => {
			const combat = createTestCombat();
			const targetSide = actorSide === "player" ? "enemy" : "player";
			combat[actorSide].currentHp = 1;
			const targetStartingHp = combat[targetSide].currentHp;
			const effects: Effect[] = [
				{
					type: "damage",
					target: "self",
					damageType: "lightning",
					damageClass: "magical",
					dice: "1d4",
				},
				{
					type: "damage",
					target: "enemy",
					damageType: "lightning",
					damageClass: "magical",
					dice: "1d4",
				},
			];

			const result = resolveSkillEffects({
				combat,
				actorSide,
				effects,
				skillId: "armour",
				skillName: "Test self-damage",
				rngState: { value: 7 },
			});

			expect(result.value[actorSide].currentHp).toBe(0);
			expect(result.value[targetSide].currentHp).toBeLessThan(targetStartingHp);
			expect(result).toEqual(
				resolveSkillEffects({
					combat,
					actorSide,
					effects,
					skillId: "armour",
					skillName: "Test self-damage",
					rngState: { value: 7 },
				}),
			);
		},
	);

	it("applies and consumes an automatic critical modifier before a later attack", () => {
		const combat = createTestCombat();
		combat.enemy.combatStats.armourClass = 1000;
		const result = resolveSkillEffects({
			combat,
			actorSide: "player",
			effects: [
				{
					type: "modifyRoll",
					target: "self",
					roll: "attack",
					mode: "automaticCritical",
					charges: 1,
					duration: { unit: "turns", value: 1 },
				},
				{
					type: "weaponAttack",
					target: "enemy",
					multiplier: 1,
					attackRiders: [],
				},
			],
			skillId: "armour",
			skillName: "Test automatic critical",
			rngState: { value: 7 },
		});

		expect(result.value.player.activeEffects).toEqual([]);
		expect(result.value.enemy.currentHp).toBeLessThan(combat.enemy.currentHp);
		expect(result.value.log).toContainEqual(
			expect.objectContaining({
				eventType: "damage_dealt",
				outcome: expect.objectContaining({ critical: true }),
			}),
		);
	});

	it("uses an Armour Class modifier resolved before a weapon attack", () => {
		const combat = createTestCombat();
		combat.enemy.combatStats.armourClass = 100;
		const startingHp = combat.enemy.currentHp;

		const result = resolveSkillEffects({
			combat,
			actorSide: "player",
			effects: [
				{
					type: "modifyStat",
					target: "enemy",
					stat: "armourClass",
					value: -100,
					duration: { unit: "turns", value: 1 },
				},
				{
					type: "weaponAttack",
					target: "enemy",
					multiplier: 1,
					attackRiders: [],
				},
			],
			skillId: "armour_break",
			skillName: "Armour Break",
			rngState: { value: 8 },
		});

		expect(result.value.enemy.currentHp).toBeLessThan(startingHp);
		expect(result.value.enemy.activeEffects).toContainEqual(
			expect.objectContaining({ type: "modifyStat", stat: "armourClass", value: -100 }),
		);
	});

	it("continues resolving later effects after a weapon attack misses", () => {
		const combat = createTestCombat();
		combat.player.combatStats.attackRollBonus = -100;
		const startingHp = combat.enemy.currentHp;

		const result = resolveSkillEffects({
			combat,
			actorSide: "player",
			effects: [
				{
					type: "weaponAttack",
					target: "enemy",
					multiplier: 1,
					attackRiders: [],
				},
				{
					type: "modifyStat",
					target: "enemy",
					stat: "armourClass",
					value: -4,
					duration: { unit: "turns", value: 1 },
				},
			],
			skillId: "armour_break",
			skillName: "Test Skill",
			rngState: { value: 7 },
		});

		expect(result.value.enemy.currentHp).toBe(startingHp);
		expect(result.value.enemy.activeEffects).toContainEqual(
			expect.objectContaining({ type: "modifyStat", stat: "armourClass", value: -4 }),
		);
	});
});
