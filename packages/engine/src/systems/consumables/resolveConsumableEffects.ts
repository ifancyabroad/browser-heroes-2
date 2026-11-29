import type { Consumable } from "@app/content";
import type { CombatState } from "../../schemas";
import type { RngResult, RngState } from "../../core/rng";
import type { ActionResolution } from "../combat/logs/actionOutcome";
import { resolveOutcomeEffect } from "../combat/effects/resolvers/resolveOutcomeEffect";

export function resolveConsumableEffects(
	combat: CombatState,
	consumable: Consumable,
	rngState: RngState,
): RngResult<ActionResolution> {
	let currentCombat = combat;
	let currentRngState = rngState;
	const outcomes: ActionResolution["outcomes"] = [];

	for (let effectIndex = 0; effectIndex < consumable.effects.length; effectIndex += 1) {
		const result = resolveOutcomeEffect({
			combat: currentCombat,
			actorSide: "player",
			effect: consumable.effects[effectIndex],
			source: {
				type: "consumable",
				consumableId: consumable.id,
				sourceName: consumable.name,
				sourceEffectKey: `effect:${effectIndex}`,
			},
			rngState: currentRngState,
		});
		currentCombat = result.value.combat;
		currentRngState = result.rngState;
		outcomes.push(...result.value.outcomes);
	}

	return { value: { combat: currentCombat, outcomes }, rngState: currentRngState };
}
