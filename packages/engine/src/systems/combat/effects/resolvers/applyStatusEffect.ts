import type { ApplyStatusEffect } from "@app/content";

import type {
	ActiveEffectSource,
	ActiveStatusEffect,
	CombatantSide,
	CombatState,
} from "../../../../schemas";

import type { RngResult, RngState } from "../../../../core/rng";

import { createEffectInstanceId } from "../../../../core/ids";

import { getCombatant, getOpponent, replaceCombatant } from "../../combatants/combatantSelectors";
import { isImmuneToStatus } from "../../combatants/isImmuneToStatus";
import { statusLabels } from "../../logs/statusLabels";
import { upsertActiveCombatEffect } from "../state/upsertActiveCombatEffect";
import { isSameActiveEffectSource } from "../state/activeEffectSource";
import type { ActionResolution } from "../../logs/actionOutcome";
import { createActiveEffectDuration } from "../state/createActiveEffectDuration";

type ApplyStatusEffectInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effect: ApplyStatusEffect;
	source: ActiveEffectSource;
	rngState: RngState;
};

export function applyStatusEffect(input: ApplyStatusEffectInput): RngResult<ActionResolution> {
	const combat = input.combat;
	const actor = getCombatant(input.combat, input.actorSide);

	const target =
		input.effect.target === "self" ? actor : getOpponent(input.combat, input.actorSide);

	const rngState = input.rngState;

	if (isImmuneToStatus(target, input.effect.statusId)) {
		return {
			value: {
				combat,
				outcomes: [
					{
						type: "resisted",
						targetName: target.name,
						subject: `being ${statusLabels[input.effect.statusId].adjective}`,
					},
				],
			},
			rngState,
		};
	}

	const activeEffect: ActiveStatusEffect = {
		id: createEffectInstanceId(
			combat.id,
			combat.turnNumber,
			actor.id,
			input.source.sourceEffectKey,
		),
		type: "status",
		sourceCombatantId: actor.id,
		sourceSide: actor.side,
		source: input.source,
		duration: createActiveEffectDuration(input.effect.duration),
		statusId: input.effect.statusId,
	};

	const resolvedTarget = getCombatant(combat, target.side);
	const refreshed = resolvedTarget.activeEffects.some((effect) =>
		isSameActiveEffectSource(effect, activeEffect),
	);
	const updatedTarget = upsertActiveCombatEffect(resolvedTarget, activeEffect);

	const updatedCombat = replaceCombatant(combat, updatedTarget);

	return {
		value: {
			combat: updatedCombat,
			outcomes: [
				{ type: "status", targetName: target.name, effect: input.effect, refreshed },
			],
		},
		rngState,
	};
}
