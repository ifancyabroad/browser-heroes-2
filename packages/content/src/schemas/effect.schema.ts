import { z } from "zod";
import {
	attributeSchema,
	attackRangeSchema,
	damageClassSchema,
	damageTypeSchema,
	diceFormulaSchema,
	skillTargetSchema,
} from "./common.schema";
import {
	damageAffinityKindSchema,
	damageAffinityOperationSchema,
	damageModifierOperationSchema,
	combatStatSchema,
	traitSchema,
} from "./modifier.schema";

export const saveOutcomeSchema = z.enum(["noEffect", "halfDamage"]);

export const saveDcSchema = z.object({
	base: z.number().int().default(8),
	attribute: attributeSchema.optional(),
	includeProficiency: z.boolean().default(true),
	bonus: z.number().int().default(0),
});

export const savingThrowSchema = z.object({
	attribute: attributeSchema,
	dc: saveDcSchema,
});

export const turnDurationSchema = z.object({
	unit: z.literal("turns"),
	value: z.number().int().positive(),
});

export const battleDurationSchema = z.object({
	unit: z.literal("battles"),
	value: z.number().int().positive(),
});

export const effectDurationSchema = z.discriminatedUnion("unit", [
	turnDurationSchema,
	battleDurationSchema,
]);

export const damageEffectSchema = z.object({
	type: z.literal("damage"),
	target: skillTargetSchema.default("enemy"),
	damageType: damageTypeSchema,
	damageClass: damageClassSchema,
	attackRange: attackRangeSchema.optional(),
	dice: diceFormulaSchema,
	attribute: attributeSchema.optional(),
});

export const healEffectSchema = z
	.object({
		type: z.literal("heal"),
		target: z.literal("self").default("self"),
		dice: diceFormulaSchema.optional(),
		percent: z.number().positive().max(1).optional(),
		attribute: attributeSchema.optional(),
	})
	.superRefine((effect, ctx) => {
		const hasDice = effect.dice !== undefined;
		const hasPercent = effect.percent !== undefined;
		if (hasDice === hasPercent) {
			ctx.addIssue({
				code: "custom",
				message: "Healing must provide either dice or percent, but not both",
				path: ["dice"],
			});
		}
		if (effect.attribute !== undefined && !hasDice) {
			ctx.addIssue({
				code: "custom",
				message: "Only dice-based healing can use an attribute",
				path: ["attribute"],
			});
		}
	});

export const statusEffectSchema = z.enum(["stunned", "silenced", "haste", "invisible"]);

export const applyStatusEffectSchema = z.object({
	type: z.literal("applyStatus"),
	target: skillTargetSchema,
	statusId: statusEffectSchema,
	duration: effectDurationSchema,
});

export const modifyStatEffectSchema = z.object({
	type: z.literal("modifyStat"),
	target: skillTargetSchema,
	stat: combatStatSchema,
	value: z.number(),
	duration: effectDurationSchema,
});

export const modifyHealingEffectSchema = z.object({
	type: z.literal("modifyHealing"),
	target: skillTargetSchema,
	multiplier: z.number().nonnegative(),
	duration: effectDurationSchema,
});

export const modifyDamageEffectSchema = z.object({
	type: z.literal("modifyDamage"),
	target: skillTargetSchema.default("self"),
	damageType: damageTypeSchema.optional(),
	damageClass: damageClassSchema.optional(),
	attackRange: attackRangeSchema.optional(),
	operation: damageModifierOperationSchema,
	value: z.number(),
	duration: effectDurationSchema,
});

export const modifyDamageTakenEffectSchema = z.object({
	type: z.literal("modifyDamageTaken"),
	target: skillTargetSchema,
	damageType: damageTypeSchema.optional(),
	damageClass: damageClassSchema.optional(),
	attackRange: attackRangeSchema.optional(),
	operation: damageModifierOperationSchema,
	value: z.number(),
	duration: effectDurationSchema,
});

export const modifyDamageAffinityEffectSchema = z.object({
	type: z.literal("modifyDamageAffinity"),
	target: skillTargetSchema,
	affinity: damageAffinityKindSchema,
	operation: damageAffinityOperationSchema,
	damageType: damageTypeSchema,
	duration: effectDurationSchema,
});

export const rollTypeSchema = z.enum(["attack", "savingThrow"]);

export const rollModeSchema = z.enum(["advantage", "disadvantage"]);

export const automaticRollOutcomeSchema = z.enum([
	"automaticSuccess",
	"automaticFailure",
	"automaticCritical",
]);

export const rollModifierModeSchema = z.union([rollModeSchema, automaticRollOutcomeSchema]);

export const modifyRollEffectSchema = z
	.object({
		type: z.literal("modifyRoll"),
		target: skillTargetSchema,
		roll: rollTypeSchema,
		mode: rollModifierModeSchema,
		attribute: attributeSchema.optional(),
		charges: z.number().int().positive().optional(),
		duration: effectDurationSchema,
	})
	.superRefine((effect, ctx) => {
		if (effect.roll === "savingThrow" && effect.mode === "automaticCritical") {
			ctx.addIssue({
				code: "custom",
				message: "Automatic criticals can only modify attack rolls",
				path: ["mode"],
			});
		}
	});

export const grantTraitEffectSchema = z.object({
	type: z.literal("grantTrait"),
	target: skillTargetSchema,
	trait: traitSchema,
	duration: effectDurationSchema,
});

export const damageOverTimeEffectSchema = z.object({
	type: z.literal("damageOverTime"),
	target: skillTargetSchema,
	damageType: damageTypeSchema,
	damageClass: damageClassSchema,
	dice: diceFormulaSchema,
	duration: effectDurationSchema,
});

export const healOverTimeEffectSchema = z.object({
	type: z.literal("healOverTime"),
	target: z.literal("self").default("self"),
	dice: diceFormulaSchema,
	duration: effectDurationSchema,
});

export const shieldEffectSchema = z.object({
	type: z.literal("shield"),
	target: z.literal("self").default("self"),
	amount: z.number().int().positive(),
	duration: effectDurationSchema,
});

const nonDamageEffectSchema = z.discriminatedUnion("type", [
	healEffectSchema,
	applyStatusEffectSchema,
	modifyStatEffectSchema,
	modifyHealingEffectSchema,
	modifyDamageEffectSchema,
	modifyDamageTakenEffectSchema,
	modifyDamageAffinityEffectSchema,
	modifyRollEffectSchema,
	grantTraitEffectSchema,
	damageOverTimeEffectSchema,
	healOverTimeEffectSchema,
	shieldEffectSchema,
]);

export const payloadEffectSchema = z.discriminatedUnion("type", [
	damageEffectSchema,
	nonDamageEffectSchema,
]);

export const savingThrowEffectSchema = z.object({
	type: z.literal("savingThrow"),
	target: skillTargetSchema.default("enemy"),
	check: savingThrowSchema,
	get effects(): z.ZodArray<typeof saveEntrySchema> {
		return z.array(saveEntrySchema).min(1);
	},
});

const saveEntrySchema = z.union([
	z.object({
		effect: damageEffectSchema,
		onSuccess: saveOutcomeSchema.default("noEffect"),
	}),
	z.object({
		get effect(): z.ZodUnion<[typeof nonDamageEffectSchema, typeof savingThrowEffectSchema]> {
			return z.union([nonDamageEffectSchema, savingThrowEffectSchema]);
		},
		onSuccess: z.literal("noEffect").default("noEffect"),
	}),
]);

// Bound recursive declarations when this schema is embedded in serialized run state.
export const outcomeEffectSchema: z.ZodType<OutcomeEffect, OutcomeEffectInput> = z.union([
	payloadEffectSchema,
	savingThrowEffectSchema,
]);

export const attackRiderTimingSchema = z.enum(["onHit", "onCrit"]);

export const attackRiderSchema = z.object({
	timing: attackRiderTimingSchema,
	effects: z.array(outcomeEffectSchema).min(1),
});

export const attackEffectSchema = z
	.object({
		type: z.literal("attack"),
		target: skillTargetSchema.default("enemy"),
		attribute: attributeSchema,
		proficient: z.boolean().default(true),
		rollMode: rollModeSchema.optional(),
		damage: z.array(damageEffectSchema).min(1),
		attackRiders: z.array(attackRiderSchema).default([]),
	})
	.refine((effect) => effect.damage.every((damage) => damage.target === effect.target), {
		message: "Primary damage must target the attack target",
		path: ["damage"],
	});

export const weaponAttackEffectSchema = z.object({
	type: z.literal("weaponAttack"),
	target: z.literal("enemy").default("enemy"),
	multiplier: z.number().positive().default(1),
	damageTypeOverride: damageTypeSchema.optional(),
	damageClassOverride: damageClassSchema.optional(),
	attackRangeOverride: attackRangeSchema.optional(),
	rollMode: rollModeSchema.optional(),
	attackRiders: z.array(attackRiderSchema).default([]),
});

export const effectSchema = z.union([
	outcomeEffectSchema,
	attackEffectSchema,
	weaponAttackEffectSchema,
]);

export type StatusEffect = z.infer<typeof statusEffectSchema>;
export type TurnDuration = z.infer<typeof turnDurationSchema>;
export type BattleDuration = z.infer<typeof battleDurationSchema>;
export type EffectDuration = z.infer<typeof effectDurationSchema>;

export type SaveOutcome = z.infer<typeof saveOutcomeSchema>;
export type SavingThrow = z.infer<typeof savingThrowSchema>;
export type RollType = z.infer<typeof rollTypeSchema>;
export type RollMode = z.infer<typeof rollModeSchema>;
export type AutomaticRollOutcome = z.infer<typeof automaticRollOutcomeSchema>;
export type RollModifierMode = z.infer<typeof rollModifierModeSchema>;

export type AttackRiderTiming = z.infer<typeof attackRiderTimingSchema>;
export type AttackRider = z.infer<typeof attackRiderSchema>;

export type PayloadEffect = z.infer<typeof payloadEffectSchema>;
export type SaveEntry = z.infer<typeof saveEntrySchema>;
export type SavingThrowEffect = z.infer<typeof savingThrowEffectSchema>;
export type OutcomeEffect = PayloadEffect | SavingThrowEffect;
export type OutcomeEffectInput =
	| z.input<typeof payloadEffectSchema>
	| z.input<typeof savingThrowEffectSchema>;
export type Effect = z.infer<typeof effectSchema>;

export type DamageEffect = z.infer<typeof damageEffectSchema>;
export type AttackEffect = z.infer<typeof attackEffectSchema>;
export type WeaponAttackEffect = z.infer<typeof weaponAttackEffectSchema>;
export type HealEffect = z.infer<typeof healEffectSchema>;
export type ApplyStatusEffect = z.infer<typeof applyStatusEffectSchema>;
export type ModifyStatEffect = z.infer<typeof modifyStatEffectSchema>;
export type ModifyHealingEffect = z.infer<typeof modifyHealingEffectSchema>;
export type ModifyDamageEffect = z.infer<typeof modifyDamageEffectSchema>;
export type ModifyDamageTakenEffect = z.infer<typeof modifyDamageTakenEffectSchema>;
export type ModifyDamageAffinityEffect = z.infer<typeof modifyDamageAffinityEffectSchema>;
export type ModifyRollEffect = z.infer<typeof modifyRollEffectSchema>;
export type GrantTraitEffect = z.infer<typeof grantTraitEffectSchema>;
export type DamageOverTimeEffect = z.infer<typeof damageOverTimeEffectSchema>;
export type HealOverTimeEffect = z.infer<typeof healOverTimeEffectSchema>;
export type ShieldEffect = z.infer<typeof shieldEffectSchema>;
