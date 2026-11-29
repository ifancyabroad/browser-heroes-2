import type { OutcomeEffect } from "@app/content";

import type { ActiveEffectSource, CombatantSide, CombatState } from "../../../schemas";
import type { RngResult, RngState } from "../../../core/rng";

import type { ActionResolution } from "../logs/actionOutcome";
import { resolveOutcomeEffect } from "../effects/resolvers/resolveOutcomeEffect";

type ResolveAttackRidersInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effects: OutcomeEffect[];
	source: ActiveEffectSource;
	rngState: RngState;
	critical: boolean;
};

export function resolveAttackRiders(input: ResolveAttackRidersInput): RngResult<ActionResolution> {
	let combat = input.combat;
	let rngState = input.rngState;
	const outcomes: ActionResolution["outcomes"] = [];

	for (const [index, effect] of input.effects.entries()) {
		const source: ActiveEffectSource = {
			...input.source,
			sourceEffectKey: `${input.source.sourceEffectKey}:effect:${index}`,
		};
		// Temporarily preserve pre-refactor rider damage until critical scaling is balanced.
		const result = resolveOutcomeEffect({
			...input,
			combat,
			rngState,
			effect,
			source,
			critical: false,
		});

		combat = result.value.combat;
		rngState = result.rngState;
		outcomes.push(...result.value.outcomes);
	}

	return { value: { combat, outcomes }, rngState };
}
