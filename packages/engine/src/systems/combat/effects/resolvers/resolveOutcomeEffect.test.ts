import { describe, expect, it } from "vitest";
import {
	attackEffectSchema,
	savingThrowEffectSchema,
	effectSchema,
	FEATS_BY_ID,
	type SavingThrowEffect,
} from "@app/content";
import { createTestCombat } from "../../../../test/createTestCombat";
import { resolveOutcomeEffect } from "./resolveOutcomeEffect";
import { resolveAttackEffect } from "./resolveAttackEffect";
import { applyTemporaryModifierEffect } from "./applyTemporaryModifierEffect";
import { resolveCombatSavingThrow } from "../../checks/resolveCombatSavingThrow";
import { resolveSkillEffects } from "../../skills/resolveSkillEffects";
import { assessEnemyEffect } from "../../enemy/assessment/assessEnemyEffect";
import { effectTargetsEnemy } from "../targeting/effectTargetsEnemy";

const source = {
	type: "skill",
	skillId: "flame_arrow",
	sourceName: "Flame Arrow",
	sourceEffectKey: "effect:0",
} as const;
const damage = {
	type: "damage",
	target: "enemy",
	dice: "3d6",
	damageType: "fire",
	damageClass: "magical",
} as const;
const status = {
	type: "applyStatus",
	target: "enemy",
	statusId: "silenced",
	duration: { unit: "turns", value: 2 },
} as const;

function force(
	combat: ReturnType<typeof createTestCombat>,
	target: "self" | "enemy",
	roll: "attack" | "savingThrow",
	mode: "automaticSuccess" | "automaticFailure" | "automaticCritical",
) {
	return applyTemporaryModifierEffect({
		combat,
		actorSide: "player",
		source,
		rngState: { value: 0 },
		effect: {
			type: "modifyRoll",
			target,
			roll,
			mode,
			charges: 1,
			duration: { unit: "turns", value: 3 },
		},
	}).value.combat;
}

function save(): SavingThrowEffect {
	return savingThrowEffectSchema.parse({
		type: "savingThrow",
		target: "enemy",
		check: { attribute: "constitution", dc: { base: 8 } },
		effects: [{ effect: damage, onSuccess: "halfDamage" }, { effect: status }],
	});
}

describe("composed effect resolution", () => {
	it.each([
		["stunned", "stunImmunity"],
		["silenced", "silenceImmunity"],
	] as const)(
		"blocks %s after a failed save without suppressing damage or charge consumption",
		(statusId, trait) => {
			const combat = force(createTestCombat(), "enemy", "savingThrow", "automaticFailure");
			const effect = save();
			effect.effects[1].effect = { ...status, statusId };
			const input = {
				combat,
				actorSide: "player" as const,
				source,
				effect,
				rngState: { value: 7 },
			};
			const ordinary = resolveOutcomeEffect(input);
			combat.enemy.combatStats.traits = [trait];

			const result = resolveOutcomeEffect(input);

			expect(result.value.combat.enemy.activeEffects).toEqual([]);
			expect(result.value.outcomes).toContainEqual({
				type: "resisted",
				targetName: combat.enemy.name,
				subject: `being ${statusId}`,
			});
			expect(result.value.outcomes.filter((outcome) => outcome.type === "damage")).toEqual(
				ordinary.value.outcomes.filter((outcome) => outcome.type === "damage"),
			);
			expect(result.rngState).toEqual(ordinary.rngState);
		},
	);

	it.each(["automaticSuccess", "automaticFailure"] as const)(
		"shares one save and one charge across mixed outcomes: %s",
		(mode) => {
			const combat = force(createTestCombat(), "enemy", "savingThrow", mode);
			const before = structuredClone(combat);
			const effect = save();
			const check = resolveCombatSavingThrow({
				combat,
				attackerSide: "player",
				defenderSide: "enemy",
				save: effect.check,
				rngState: { value: 7 },
			});
			const result = resolveOutcomeEffect({
				combat,
				actorSide: "player",
				source,
				rngState: { value: 7 },
				effect,
			});
			expect(
				result.value.combat.enemy.activeEffects.filter(
					(effect) => effect.type === "modifyRoll",
				),
			).toEqual([]);
			expect(
				result.value.combat.enemy.activeEffects.some((effect) => effect.type === "status"),
			).toBe(mode === "automaticFailure");
			// Damage follows the one shared save, without a second check for silence.
			const direct = resolveOutcomeEffect({
				combat: check.value.combat,
				actorSide: "player",
				source,
				rngState: check.rngState,
				effect: damage,
			});
			const fullDamage = 100 - direct.value.combat.enemy.currentHp;
			expect(100 - result.value.combat.enemy.currentHp).toBe(
				mode === "automaticSuccess" ? Math.floor(fullDamage / 2) : fullDamage,
			);
			expect(result.rngState).toEqual(direct.rngState);
			if (mode === "automaticSuccess") {
				expect(result.value.outcomes).toContainEqual({
					type: "resisted",
					targetName: combat.enemy.name,
					subject: "being silenced",
				});
			}

			expect(combat).toEqual(before);
			expect(
				resolveOutcomeEffect({
					combat: JSON.parse(JSON.stringify(combat)),
					actorSide: "player",
					source,
					rngState: { value: 7 },
					effect,
				}),
			).toEqual(result);
		},
	);
	it("skips nested checks and all payload rolls when the outer save negates the group", () => {
		const combat = force(createTestCombat(), "enemy", "savingThrow", "automaticSuccess");
		const effect = savingThrowEffectSchema.parse({ ...save(), effects: [{ effect: save() }] });
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "player",
			source,
			rngState: { value: 7 },
			effect,
		});
		const check = resolveCombatSavingThrow({
			combat,
			attackerSide: "player",
			defenderSide: "enemy",
			save: effect.check,
			rngState: { value: 7 },
		});
		expect(result.rngState).toEqual(check.rngState);
		expect(result.value.combat.enemy.currentHp).toBe(100);
		expect(result.value.outcomes.map((outcome) => outcome.type)).toEqual(["resisted"]);
	});

	it("halves damage after resistance and before shields", () => {
		let combat = force(createTestCombat(), "enemy", "savingThrow", "automaticSuccess");
		combat.enemy.combatStats.damageAffinities.resistances = ["fire"];
		combat = applyTemporaryModifierEffect({
			combat,
			actorSide: "player",
			source: { ...source, sourceEffectKey: "incoming" },
			rngState: { value: 0 },
			effect: {
				type: "modifyDamageTaken",
				target: "enemy",
				operation: "add",
				value: 5,
				duration: { unit: "turns", value: 2 },
			},
		}).value.combat;
		combat = resolveOutcomeEffect({
			combat,
			actorSide: "enemy",
			source,
			rngState: { value: 0 },
			effect: {
				type: "shield",
				target: "self",
				amount: 2,
				duration: { unit: "turns", value: 2 },
			},
		}).value.combat;
		const effect = savingThrowEffectSchema.parse({
			...save(),
			effects: [{ effect: { ...damage, dice: "1d4+19" }, onSuccess: "halfDamage" }],
		});
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "player",
			source,
			rngState: { value: 7 },
			effect,
		});
		expect(result.value.outcomes[0]).toMatchObject({
			type: "damage",
			hpDamage: 4,
			absorbedDamage: 2,
			affinity: "resistant",
			halfDamageSave: true,
		});
	});

	it("supports separate save subjects and payload targets, including targeting validation", () => {
		const combat = force(createTestCombat(), "self", "savingThrow", "automaticFailure");
		const effect = savingThrowEffectSchema.parse({
			...save(),
			target: "self",
			effects: [{ effect: status }],
		});
		expect(effectTargetsEnemy(effect)).toBe(true);
		const result = resolveOutcomeEffect({
			combat,
			actorSide: "player",
			source,
			rngState: { value: 7 },
			effect,
		});
		expect(result.value.combat.enemy.activeEffects[0]).toMatchObject({
			type: "status",
			statusId: "silenced",
		});
		expect(result.value.combat.player.activeEffects).toEqual([]);
	});

	it("refreshes each grouped payload independently and enemy assessment recognises its identity", () => {
		const combat = force(createTestCombat(), "self", "savingThrow", "automaticFailure");
		const effect = savingThrowEffectSchema.parse({
			...save(),
			effects: [{ effect: status }, { effect: { ...status, statusId: "stunned" } }],
		});
		effect.check.dc.base = 1000;
		const first = resolveOutcomeEffect({
			combat,
			actorSide: "enemy",
			source,
			rngState: { value: 7 },
			effect,
		});
		const second = resolveOutcomeEffect({
			combat: first.value.combat,
			actorSide: "enemy",
			source,
			rngState: first.rngState,
			effect,
		});
		expect(
			second.value.combat.player.activeEffects.filter((effect) => effect.type === "status"),
		).toHaveLength(2);
		expect(
			second.value.outcomes.every(
				(outcome) => outcome.type === "status" && outcome.refreshed,
			),
		).toBe(true);
		expect(
			assessEnemyEffect({
				effect,
				source: { type: "skill", skillId: source.skillId },
				sourceEffectKey: source.sourceEffectKey,
				enemy: second.value.combat.enemy,
				player: second.value.combat.player,
			}),
		).toBe(null);
	});

	it("keeps primary critical dice while riders use normal dice, including behind saves", () => {
		const combat = force(createTestCombat(), "self", "attack", "automaticCritical");
		const effect = attackEffectSchema.parse({
			type: "attack",
			attribute: "intelligence",
			damage: [{ ...damage, dice: "1d4+3" }],
			attackRiders: [
				{
					timing: "onHit",
					effects: [
						{ ...damage, dice: "1d4", damageType: "cold" },
						{
							...save(),
							check: { ...save().check, dc: { ...save().check.dc, base: 1000 } },
							effects: [{ effect: { ...damage, dice: "1d4" } }],
						},
						{
							type: "damageOverTime",
							target: "enemy",
							dice: "1d6",
							damageType: "fire",
							damageClass: "magical",
							duration: { unit: "turns", value: 2 },
						},
					],
				},
			],
		});
		const result = resolveAttackEffect({
			combat,
			actorSide: "player",
			source,
			rngState: { value: 7 },
			effect,
		});
		const damageOutcomes = result.value.outcomes.filter((outcome) => outcome.type === "damage");
		expect(damageOutcomes).toHaveLength(3);
		expect(damageOutcomes[0]).toMatchObject({ hpDamage: 6, critical: true });
		for (const outcome of damageOutcomes.slice(1)) {
			expect(outcome.critical).toBe(false);
			expect(outcome.hpDamage).toBeGreaterThanOrEqual(1);
			expect(outcome.hpDamage).toBeLessThanOrEqual(4);
		}
		expect(result.value.combat.enemy.activeEffects[0]).toMatchObject({
			type: "damageOverTime",
			dice: "1d6",
		});
	});

	it("skips on-hit riders after a miss but still applies a later self-effect", () => {
		const combat = force(createTestCombat(), "self", "attack", "automaticFailure");
		const result = resolveSkillEffects({
			combat,
			actorSide: "player",
			effects: [
				{
					type: "attack",
					target: "enemy",
					attribute: "strength",
					proficient: true,
					damage: [damage],
					attackRiders: [{ timing: "onHit", effects: [status] }],
				},
				{
					type: "applyStatus",
					target: "self",
					statusId: "stunned",
					duration: { unit: "turns", value: 1 },
				},
			],
			skillId: "armour",
			skillName: "Test attack with self-effect",
			rngState: { value: 7 },
		});
		expect(result.value.enemy.currentHp).toBe(100);
		expect(result.value.enemy.activeEffects).toEqual([]);
		expect(result.value.player.activeEffects).toContainEqual(
			expect.objectContaining({ type: "status", statusId: "stunned" }),
		);
	});

	it("fires feat riders once per attack, rather than once per damage component", () => {
		const previous = FEATS_BY_ID.berserker.attackRiders;
		try {
			FEATS_BY_ID.berserker.attackRiders = [
				{ timing: "onHit", effects: [{ ...damage, dice: "1d4" }] },
			];
			const combat = force(createTestCombat(), "self", "attack", "automaticCritical");
			combat.player.featIds = ["berserker"];
			const effect = attackEffectSchema.parse({
				type: "attack",
				attribute: "intelligence",
				damage: [
					{ ...damage, dice: "1d4" },
					{ ...damage, dice: "1d4" },
				],
			});
			const result = resolveAttackEffect({
				combat,
				actorSide: "player",
				source,
				rngState: { value: 7 },
				effect,
			});
			expect(result.value.outcomes.map((outcome) => outcome.type)).toEqual([
				"damage",
				"damage",
				"damage",
			]);
			const damageOutcomes = result.value.outcomes.filter(
				(outcome) => outcome.type === "damage",
			);
			expect(damageOutcomes.slice(0, 2).every((outcome) => outcome.critical)).toBe(true);
			expect(damageOutcomes[2].critical).toBe(false);
			expect(damageOutcomes[2].hpDamage).toBeGreaterThanOrEqual(1);
			expect(damageOutcomes[2].hpDamage).toBeLessThanOrEqual(4);
		} finally {
			FEATS_BY_ID.berserker.attackRiders = previous;
		}
	});

	it("strips unknown fields consistently with other content schemas", () => {
		expect(effectSchema.parse({ ...damage, unused: true })).toEqual(damage);
	});

	it("rejects removed operations and invalid effect combinations", () => {
		expect(effectSchema.safeParse({ type: "attackDamage" }).success).toBe(false);
		expect(
			effectSchema.safeParse({ type: "removeStatus", target: "self", allNegative: true })
				.success,
		).toBe(false);
		expect(
			savingThrowEffectSchema.safeParse({
				...save(),
				effects: [{ effect: status, onSuccess: "halfDamage" }],
			}).success,
		).toBe(false);
		expect(
			attackEffectSchema.safeParse({
				type: "attack",
				attribute: "intelligence",
				target: "self",
				damage: [damage],
			}).success,
		).toBe(false);
		expect(
			attackEffectSchema.safeParse({
				type: "attack",
				attribute: "intelligence",
				damage: [damage],
				attackRiders: [
					{
						timing: "onHit",
						effects: [{ type: "attack", attribute: "intelligence", damage: [damage] }],
					},
				],
			}).success,
		).toBe(false);
	});
});
