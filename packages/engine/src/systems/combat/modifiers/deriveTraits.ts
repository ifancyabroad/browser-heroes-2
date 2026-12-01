import type { Trait } from "@app/content";

import type { DerivedTrait, ResolvedModifier } from "./modifier.types";

export function deriveTraits(modifiers: readonly ResolvedModifier[]): DerivedTrait[] {
	const traits = new Map<Trait, DerivedTrait>();

	for (const { modifier, source } of modifiers) {
		if (modifier.type !== "grantTrait") {
			continue;
		}

		const derived = traits.get(modifier.trait);

		if (derived) {
			derived.contributions.push({ source });
		} else {
			traits.set(modifier.trait, {
				trait: modifier.trait,
				contributions: [{ source }],
			});
		}
	}

	return [...traits.values()];
}

export function toCombatantTraits(derivedTraits: readonly DerivedTrait[]): Trait[] {
	return derivedTraits.map(({ trait }) => trait);
}
