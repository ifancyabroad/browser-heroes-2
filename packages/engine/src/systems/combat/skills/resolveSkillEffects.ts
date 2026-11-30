import type { Effect, SkillId } from "@app/content";

import type { CombatantSide, CombatState } from "../../../schemas";

import type { RngResult, RngState } from "../../../core/rng";

import { resolveOutcomeEffect } from "../effects/resolvers/resolveOutcomeEffect";
import { resolveAttackEffect } from "../effects/resolvers/resolveAttackEffect";
import { resolveWeaponAttack } from "../attacks/resolveWeaponAttack";
import type { ActionResolution } from "../logs/actionOutcome";
import { formatSkillHeading } from "../logs/formatActionLog";
import { getCombatant } from "../combatants/combatantSelectors";
import { appendActionLog } from "../logs/appendActionLog";

type ResolveSkillEffectsInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effects: Effect[];
	skillId: SkillId;
	skillName: string;
	rngState: RngState;
};

export function resolveSkillEffects(input: ResolveSkillEffectsInput): RngResult<CombatState> {
	let combat = input.combat;
	let rngState = input.rngState;
	const outcomes: ActionResolution["outcomes"] = [];

	for (let effectIndex = 0; effectIndex < input.effects.length; effectIndex += 1) {
		const effect = input.effects[effectIndex];

		const result = resolveSkillEffect({
			combat,
			actorSide: input.actorSide,
			effect,
			effectIndex,
			skillId: input.skillId,
			skillName: input.skillName,
			rngState,
		});

		combat = result.value.combat;
		outcomes.push(...result.value.outcomes);
		rngState = result.rngState;
	}

	const actor = getCombatant(combat, input.actorSide);
	return {
		value: appendActionLog({
			combat,
			actor: actor.side,
			heading: formatSkillHeading(actor.name, input.skillName, outcomes),
			eventType: "skill_used",
			outcomes,
		}),
		rngState,
	};
}

function resolveSkillEffect(
	input: Omit<ResolveSkillEffectsInput, "effects"> & {
		effect: Effect;
		effectIndex: number;
	},
): RngResult<ActionResolution> {
	const source = {
		type: "skill" as const,
		skillId: input.skillId,
		sourceName: input.skillName,
		sourceEffectKey: `effect:${input.effectIndex}`,
	};

	switch (input.effect.type) {
		case "attack":
			return resolveAttackEffect({ ...input, effect: input.effect, source });
		case "weaponAttack":
			return resolveWeaponAttack({
				combat: input.combat,
				actorSide: input.actorSide,
				rngState: input.rngState,
				skill: {
					effect: input.effect,
					effectIndex: input.effectIndex,
					skillId: input.skillId,
					skillName: input.skillName,
				},
			});
		default:
			return resolveOutcomeEffect({ ...input, effect: input.effect, source });
	}
}
