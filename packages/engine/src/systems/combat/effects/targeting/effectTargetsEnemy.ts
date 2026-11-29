import type { Effect } from "@app/content";

// A self-targeted check can still gate consequences applied to the opponent.
export function effectTargetsEnemy(effect: Effect): boolean {
	if (effect.target === "enemy") {
		return true;
	}
	switch (effect.type) {
		case "savingThrow":
			return effect.effects.some((entry) => effectTargetsEnemy(entry.effect));
		case "attack":
			return (
				effect.damage.some(effectTargetsEnemy) ||
				effect.attackRiders.some((rider) => rider.effects.some(effectTargetsEnemy))
			);
		default:
			return false;
	}
}
