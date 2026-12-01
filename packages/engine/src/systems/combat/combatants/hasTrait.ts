import type { Trait } from "@app/content";

import type { CombatantState } from "../../../schemas";

export function hasTrait(combatant: CombatantState, trait: Trait): boolean {
	return (
		combatant.combatStats.traits.includes(trait) ||
		combatant.activeEffects.some(
			(effect) => effect.type === "grantTrait" && effect.trait === trait,
		)
	);
}
