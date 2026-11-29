import type { AttackEffect } from "@app/content";

import type { CombatantSide, CombatState, ActiveEffectSource } from "../../../../schemas";

import type { RngResult, RngState } from "../../../../core/rng";

import type { ActionResolution } from "../../logs/actionOutcome";
import { getCombatant, getOpponent } from "../../combatants/combatantSelectors";
import { resolveAttackRoll } from "../../checks/resolveAttackRoll";
import { consumeCombatantRollModifierCharges } from "../modifiers/consumeRollModifierCharges";
import { resolveDamageEffect } from "./resolveDamageEffect";
import { resolveAttackRiders } from "../../attacks/resolveAttackRiders";
import { resolveFeatAttackRiders } from "../../attacks/resolveFeatAttackRiders";

type ResolveAttackEffectInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effect: AttackEffect;
	source: Extract<ActiveEffectSource, { type: "skill" }>;
	rngState: RngState;
};

export function resolveAttackEffect(input: ResolveAttackEffectInput): RngResult<ActionResolution> {
	const actor = getCombatant(input.combat, input.actorSide);
	const target =
		input.effect.target === "self" ? actor : getOpponent(input.combat, input.actorSide);
	const roll = resolveAttackRoll({
		rngState: input.rngState,
		attacker: actor,
		defender: target,
		attribute: input.effect.attribute,
		proficient: input.effect.proficient,
		rollMode: input.effect.rollMode,
	});
	let combat = consumeCombatantRollModifierCharges(
		input.combat,
		actor.side,
		roll.value.consumedEffectIds,
	);
	let rngState = roll.rngState;

	if (!roll.value.hit) {
		return {
			value: {
				combat,
				outcomes: [{ type: "miss", targetId: target.id, targetName: target.name }],
			},
			rngState,
		};
	}

	const outcomes: ActionResolution["outcomes"] = [];

	for (const effect of input.effect.damage) {
		const result = resolveDamageEffect({
			...input,
			combat,
			rngState,
			effect,
			critical: roll.value.critical,
		});

		combat = result.value.combat;
		rngState = result.rngState;
		outcomes.push(...result.value.outcomes);
	}

	for (const [index, rider] of input.effect.attackRiders.entries()) {
		if (rider.timing === "onCrit" && !roll.value.critical) {
			continue;
		}

		const result = resolveAttackRiders({
			combat,
			actorSide: input.actorSide,
			rngState,
			critical: roll.value.critical,
			effects: rider.effects,
			source: {
				...input.source,
				sourceEffectKey: `${input.source.sourceEffectKey}:rider:${index}`,
			},
		});
		combat = result.value.combat;
		rngState = result.rngState;
		outcomes.push(...result.value.outcomes);
	}

	const feats = resolveFeatAttackRiders({
		combat,
		actorSide: input.actorSide,
		rngState,
		critical: roll.value.critical,
	});
	return {
		value: { combat: feats.value.combat, outcomes: [...outcomes, ...feats.value.outcomes] },
		rngState: feats.rngState,
	};
}
