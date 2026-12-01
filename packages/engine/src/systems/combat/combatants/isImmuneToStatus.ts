import type { StatusEffect, Trait } from "@app/content";

import type { CombatantState } from "../../../schemas";
import { hasTrait } from "./hasTrait";

const statusImmunityTraits: Partial<Record<StatusEffect, Trait>> = {
	stunned: "stunImmunity",
	silenced: "silenceImmunity",
};

export function isImmuneToStatus(combatant: CombatantState, statusId: StatusEffect): boolean {
	const trait = statusImmunityTraits[statusId];
	return trait !== undefined && hasTrait(combatant, trait);
}
