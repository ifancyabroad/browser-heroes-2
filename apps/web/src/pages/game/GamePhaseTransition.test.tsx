import { fireEvent, render, screen } from "@testing-library/react";
import type { RunView } from "@app/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../features/combat", async () => {
	const { ResourceBar } = await import("../../components/ResourceBar");
	const { EnemyPortrait } = await import("../../features/combat/components/EnemyPortrait");
	return {
		CombatView: ({ run }: { run: RunView }) => (
			<div>
				Frozen combat frame
				<ResourceBar
					label="HP"
					tone="hp"
					value="Health"
					fillPercent={run.state.phase === "dead" ? 0 : 50}
					animateChanges
				/>
				<EnemyPortrait
					enemyId="enemy"
					currentHp={100}
					portrait="enemy.png"
					name="Enemy portrait"
					isSlain={false}
				/>
			</div>
		),
	};
});

import { GamePhaseTransition } from "./GamePhaseTransition";
import { CombatView } from "../../features/combat";

function createRun(phase: "combat" | "dead"): RunView {
	return { id: "run-id", state: { phase } } as RunView;
}

function setReducedMotion(matches: boolean) {
	Object.defineProperty(window, "matchMedia", {
		configurable: true,
		value: vi
			.fn()
			.mockReturnValue({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
	});
}

describe("GamePhaseTransition", () => {
	beforeEach(() => {
		setReducedMotion(false);
	});

	it.each(["combat", "dead"] as const)("renders %s without a transition initially", (phase) => {
		render(<GamePhaseTransition run={createRun(phase)}>Current phase</GamePhaseTransition>);

		expect(screen.getByText("Current phase")).toBeInTheDocument();
	});

	it("holds the combat frame during a combat-to-death transition", () => {
		const { rerender } = render(
			<GamePhaseTransition run={createRun("combat")}>Combat phase</GamePhaseTransition>,
		);

		rerender(<GamePhaseTransition run={createRun("dead")}>Death phase</GamePhaseTransition>);

		const frame = screen.getByText("Frozen combat frame").parentElement!;
		expect(frame).toHaveAttribute("aria-hidden", "true");
		expect(screen.queryByText("Death phase")).not.toBeInTheDocument();

		fireEvent.animationEnd(frame);
		expect(screen.getByText("Death phase")).toBeInTheDocument();
	});

	it("skips transitions when reduced motion is preferred", () => {
		setReducedMotion(true);
		const { rerender } = render(
			<GamePhaseTransition run={createRun("combat")}>Combat phase</GamePhaseTransition>,
		);

		rerender(<GamePhaseTransition run={createRun("dead")}>Death phase</GamePhaseTransition>);

		expect(screen.getByText("Death phase")).toBeInTheDocument();
		expect(screen.queryByText("Frozen combat frame")).not.toBeInTheDocument();
	});

	it("preserves the live combat nodes, health animation, and loaded portrait on death", () => {
		const combat = createRun("combat");
		const { rerender } = render(
			<GamePhaseTransition run={combat}>
				<CombatView run={combat} />
			</GamePhaseTransition>,
		);
		const portrait = screen.getByRole("img", { name: "Enemy portrait" });
		fireEvent.load(portrait);
		const health = screen.getByLabelText("HP Health");
		expect(portrait).toHaveClass("opacity-100");

		rerender(<GamePhaseTransition run={createRun("dead")}>Death phase</GamePhaseTransition>);

		expect(screen.getByAltText("Enemy portrait")).toBe(portrait);
		expect(portrait).toHaveClass("opacity-100");
		expect(screen.getByLabelText("HP Health")).toBe(health);
		expect(health.firstElementChild).toHaveStyle({
			"--bh-resource-bar-chunk-old": "50%",
			"--bh-resource-bar-chunk-new": "0%",
		});
		// A refreshed snapshot of the same phase must not restart the transition or its feedback.
		const damageChunk = health.firstElementChild;
		rerender(<GamePhaseTransition run={createRun("dead")}>Death phase</GamePhaseTransition>);
		expect(screen.getByAltText("Enemy portrait")).toBe(portrait);
		expect(health.firstElementChild).toBe(damageChunk);
		const frame = screen.getByText("Frozen combat frame").parentElement!;
		fireEvent.animationEnd(portrait);
		expect(screen.queryByText("Death phase")).not.toBeInTheDocument();
		fireEvent.animationEnd(frame);
		expect(screen.getByText("Death phase")).toBeInTheDocument();
	});

	it("cancels the transition when a different run is loaded", () => {
		const { rerender } = render(
			<GamePhaseTransition run={createRun("combat")}>Combat phase</GamePhaseTransition>,
		);
		rerender(<GamePhaseTransition run={createRun("dead")}>Death phase</GamePhaseTransition>);
		rerender(
			<GamePhaseTransition run={{ ...createRun("dead"), id: "another-run" }}>
				New run
			</GamePhaseTransition>,
		);
		expect(screen.getByText("New run")).toBeInTheDocument();
		expect(screen.queryByText("Frozen combat frame")).not.toBeInTheDocument();
	});
});
