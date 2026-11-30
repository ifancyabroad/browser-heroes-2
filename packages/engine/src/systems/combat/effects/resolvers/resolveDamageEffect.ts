import type { DamageEffect } from "@app/content";

import type { CombatantSide, CombatState } from "../../../../schemas";

import type { RngResult, RngState } from "../../../../core/rng";

import { getCombatant, getOpponent, replaceCombatant } from "../../combatants/combatantSelectors";
import { applyDamage } from "../../damage/applyDamage";
import { calculateDamage } from "../../damage/calculateDamage";
import type { ActionResolution } from "../../logs/actionOutcome";

type ResolveDamageEffectInput = {
	combat: CombatState;
	actorSide: CombatantSide;
	effect: DamageEffect;
	rngState: RngState;
	critical?: boolean;
	halfDamageSave?: boolean;
};

export function resolveDamageEffect(input: ResolveDamageEffectInput): RngResult<ActionResolution> {
	const actor = getCombatant(input.combat, input.actorSide);
	const target =
		input.effect.target === "self" ? actor : getOpponent(input.combat, input.actorSide);
	const damage = calculateDamage({
		rngState: input.rngState,
		attacker: actor,
		defender: target,
		dice: input.effect.dice,
		damageType: input.effect.damageType,
		damageClass: input.effect.damageClass,
		attackRange: input.effect.attackRange,
		attribute: input.effect.attribute,
		critical: input.critical,
	});
	const resolvedDamage = input.halfDamageSave
		? { ...damage.value, amount: Math.floor(damage.value.amount / 2) }
		: damage.value;
	const applied = applyDamage(target, resolvedDamage);
	return {
		value: {
			combat: replaceCombatant(input.combat, applied.combatant),
			outcomes: [
				{
					type: "damage",
					targetId: target.id,
					targetName: target.name,
					damageType: input.effect.damageType,
					hpDamage: applied.hpDamage,
					absorbedDamage: applied.absorbedDamage,
					affinity: resolvedDamage.affinity,
					critical: input.critical ?? false,
					halfDamageSave: input.halfDamageSave ?? false,
				},
			],
		},
		rngState: damage.rngState,
	};
}
