import type { OutcomeEffect, SavingThrowEffect } from "@app/content";

import type { ActiveEffectSource, CombatantSide, CombatState } from "../../../../schemas";

import type { RngResult, RngState } from "../../../../core/rng";

import type { ActionResolution } from "../../logs/actionOutcome";
import { getCombatant, getOpponent } from "../../combatants/combatantSelectors";
import { statusLabels } from "../../logs/statusLabels";
import { resolveCombatSavingThrow } from "../../checks/resolveCombatSavingThrow";
import { resolveDamageEffect } from "./resolveDamageEffect";
import { resolveHealEffect } from "./resolveHealEffect";
import { applyStatusEffect } from "./applyStatusEffect";
import { applyTemporaryModifierEffect } from "./applyTemporaryModifierEffect";
import { applyRecurringEffect } from "./applyRecurringEffect";

type ResolveOutcomeEffectInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effect: OutcomeEffect;
	source: ActiveEffectSource;
	rngState: RngState;
	critical?: boolean;
};

export function resolveOutcomeEffect(
	input: ResolveOutcomeEffectInput,
): RngResult<ActionResolution> {
	const { effect } = input;
	switch (effect.type) {
		case "savingThrow":
			return resolveSavingThrowEffect({ ...input, effect });
		case "damage":
			return resolveDamageEffect({ ...input, effect });
		case "heal":
			return resolveHealEffect({ ...input, effect });
		case "applyStatus":
			return applyStatusEffect({ ...input, effect });
		case "modifyStat":
		case "modifyHealing":
		case "modifyDamage":
		case "modifyDamageTaken":
		case "modifyDamageAffinity":
		case "modifyRoll":
		case "grantTrait":
			return applyTemporaryModifierEffect({ ...input, effect });
		case "damageOverTime":
		case "healOverTime":
		case "shield":
			return applyRecurringEffect({ ...input, effect });
	}
}

function resolveSavingThrowEffect(
	input: ResolveOutcomeEffectInput & { effect: SavingThrowEffect },
): RngResult<ActionResolution> {
	const { effect } = input;

	const target =
		effect.target === "self"
			? getCombatant(input.combat, input.actorSide)
			: getOpponent(input.combat, input.actorSide);
	const save = resolveCombatSavingThrow({
		combat: input.combat,
		rngState: input.rngState,
		attackerSide: input.actorSide,
		defenderSide: target.side,
		save: effect.check,
	});

	let combat = save.value.combat;
	let rngState = save.rngState;
	const outcomes: ActionResolution["outcomes"] = [];
	const resistedEffects: OutcomeEffect[] = [];

	for (const [index, entry] of effect.effects.entries()) {
		if (save.value.success && entry.onSuccess === "noEffect") {
			resistedEffects.push(entry.effect);
			continue;
		}

		const child = {
			...input,
			combat,
			rngState,
			effect: entry.effect,
			source: {
				...input.source,
				sourceEffectKey: `${input.source.sourceEffectKey}:save:${index}`,
			},
		};
		const result =
			entry.effect.type === "damage"
				? resolveDamageEffect({
						...child,
						effect: entry.effect,
						halfDamageSave: save.value.success,
					})
				: resolveOutcomeEffect(child);

		combat = result.value.combat;
		rngState = result.rngState;
		outcomes.push(...result.value.outcomes);
	}

	if (resistedEffects.length > 0) {
		outcomes.push({
			type: "resisted",
			targetName: target.name,
			subject: resistedSubject(resistedEffects, input.source.sourceName),
		});
	}

	return { value: { combat, outcomes }, rngState };
}

function resistedSubject(effects: OutcomeEffect[], sourceName: string): string {
	const effect = effects.length === 1 ? effects[0] : undefined;
	if (effect?.type === "applyStatus") {
		return `being ${statusLabels[effect.statusId].adjective}`;
	}
	if (effect?.type === "damage" || effect?.type === "damageOverTime") {
		return `${effect.damageType} damage`;
	}
	return `${sourceName}'s effects`;
}
