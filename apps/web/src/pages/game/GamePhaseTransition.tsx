import { type AnimationEvent, type PropsWithChildren, useState } from "react";
import clsx from "clsx";
import type { RunPhase } from "@app/engine";
import type { RunView } from "@app/shared";
import { CombatView } from "../../features/combat";
import styles from "./GamePhaseTransition.module.css";

type GamePhaseTransitionProps = PropsWithChildren<{
	run: RunView;
}>;

type PresentationState = {
	runId: string;
	phase: RunPhase;
	animation: "exit" | "entrance" | null;
};

export function GamePhaseTransition({ children, run }: GamePhaseTransitionProps) {
	const [presentation, setPresentation] = useState<PresentationState>({
		runId: run.id,
		phase: run.state.phase,
		animation: null,
	});

	if (presentation.runId !== run.id || presentation.phase !== run.state.phase) {
		const isCombatDeath =
			presentation.runId === run.id &&
			presentation.phase === "combat" &&
			run.state.phase === "dead";
		const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		// Select the outgoing view before React commits the new phase, preserving combat state.
		setPresentation({
			runId: run.id,
			phase: run.state.phase,
			animation: isCombatDeath && !prefersReducedMotion ? "exit" : null,
		});
	}

	const isExiting = presentation.animation === "exit";

	function handleTransitionEnd(event: AnimationEvent<HTMLDivElement>) {
		if (event.target !== event.currentTarget || !isExiting) {
			return;
		}

		setPresentation({ ...presentation, animation: "entrance" });
	}

	// Keep the same parent in every phase so starting an exit animation does not remount its view.
	return (
		<div
			className={clsx(
				"h-full",
				isExiting && styles.transitionFrame,
				presentation.animation === "entrance" && styles.entrance,
			)}
			inert={isExiting}
			aria-hidden={isExiting || undefined}
			onAnimationEnd={handleTransitionEnd}
		>
			{isExiting ? <CombatView run={run} /> : children}
		</div>
	);
}
