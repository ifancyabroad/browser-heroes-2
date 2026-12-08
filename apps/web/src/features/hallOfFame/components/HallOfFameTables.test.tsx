import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GhostHallOfFameTable, HeroHallOfFameTable } from "./HallOfFameTables";

describe("HeroHallOfFameTable", () => {
	it("marks Daily Challenge heroes, highlights ownership, and opens dossiers", () => {
		const onSelectRun = vi.fn();
		render(
			<HeroHallOfFameTable
				onSelectRun={onSelectRun}
				entries={[
					{
						rank: 4,
						runId: "run-id",
						heroName: "Ada",
						displayName: "Player",
						classId: "mage",
						level: 8,
						zoneNumber: 4,
						zone: "ocean",
						day: 3,
						kills: 31,
						status: "dead",
						mode: "dailyChallenge",
						slainBy: null,
						completedAt: "2026-08-23T12:00:00.000Z",
						isCurrentUser: true,
					},
				]}
			/>,
		);

		const challengeMarker = screen.getByLabelText("Daily Challenge");
		expect(challengeMarker.parentElement).toHaveClass("absolute");
		expect(challengeMarker.parentElement).not.toHaveClass("bg-bg-base");
		expect(screen.queryByText("Ocean")).not.toBeInTheDocument();
		expect(screen.getAllByRole("row")[1].children[3]).toHaveTextContent(/^4$/);
		expect(screen.getByText("Ada")).toHaveClass("text-primary");
		expect(screen.getByText("Player")).toHaveClass("text-text-muted");
		expect(screen.getByText("Player")).toHaveTextContent("@Player");
		expect(screen.queryByText("YOU")).not.toBeInTheDocument();
		const row = screen
			.getByRole("button", { name: "Inspect hero Ada owned by @Player" })
			.closest("tr");
		expect(row).toHaveClass("bg-bg-panel");
		fireEvent.click(screen.getByRole("button", { name: "Inspect hero Ada owned by @Player" }));
		expect(onSelectRun).toHaveBeenCalledWith("run-id");
	});

	it("marks the current user's ghosts and opens their source hero dossiers", () => {
		const onSelectRun = vi.fn();
		render(
			<GhostHallOfFameTable
				onSelectRun={onSelectRun}
				entries={[
					{
						rank: 2,
						ghostId: "ghost-id",
						sourceRunId: "source-run-id",
						name: "Echo",
						displayName: null,
						classId: "mage",
						heroLevel: 6,
						encounterLevel: 12,
						kills: 4,
						status: "banished",
						banishedBy: {
							sourceId: "banisher-run-id",
							heroName: "Dawn",
							classId: "priest",
							heroLevel: 7,
						},
						isCurrentUser: true,
					},
				]}
			/>,
		);

		expect(screen.getByRole("columnheader", { name: "ZONE" })).toBeInTheDocument();
		expect(screen.getByText("12")).toBeInTheDocument();
		expect(screen.getByText("Echo")).toHaveClass("text-primary");
		expect(screen.queryByText("YOU")).not.toBeInTheDocument();
		expect(screen.queryByText("Player")).not.toBeInTheDocument();
		expect(screen.getByText("Dawn the Priest")).toBeInTheDocument();
		const action = screen.getByRole("button", { name: "Inspect hero Echo" });
		fireEvent.click(action);
		expect(onSelectRun).toHaveBeenCalledExactlyOnceWith("source-run-id");
		onSelectRun.mockClear();
		fireEvent.click(action.closest("tr")!);
		expect(onSelectRun).toHaveBeenCalledExactlyOnceWith("source-run-id");
	});
});
