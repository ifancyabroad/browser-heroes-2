import { describe, expect, it } from "vitest";
import { createTestRunState } from "../../../test/createTestRunState";
import { createCombat } from "../../combat/createCombat";
import { applyVictoryReward } from "./applyVictoryReward";

describe("ghost victory rewards", () => {
	function reward(source: "player" | "system", kills: number, zoneNumber = 4) {
		const state = createTestRunState();
		state.phase = "combat";
		state.battleNumber = zoneNumber * 10 - 5;
		state.zoneNumber = zoneNumber;
		state.combat = createCombat({
			runId: state.id,
			seed: state.seed,
			hero: state.hero,
			battleNumber: state.battleNumber,
			zoneNumber,
			zone: state.zone,
			endlessCycle: 1,
			ghostEncounter: {
				ghostId: "ghost",
				ghost: {
					username: "Owner",
					source,
					kills,
				},
				hero: state.hero,
			},
		});

		state.combat!.status = "player_won";
		state.combat!.enemy.currentHp = 0;

		return applyVictoryReward(state)!;
	}

	it("gives system ghosts the same baseline choices as zero-kill player ghosts", () => {
		expect(reward("system", 0).state.pendingRewardChoice).toEqual(
			reward("player", 0).state.pendingRewardChoice,
		);
	});

	it("scales offered rewards without changing instant XP or gold", () => {
		const baseline = reward("player", 0);
		const notorious = reward("player", 16);

		expect(notorious.reward).toEqual(baseline.reward);
		expect(baseline.state.pendingRewardChoice!.options[2]).toEqual({
			type: "gold",
			amount: 400,
		});
		expect(notorious.state.pendingRewardChoice!.options[2]).toEqual({
			type: "gold",
			amount: 2000,
		});
	});

	it("keeps gold scaling beyond the equipment tier ceiling", () => {
		const moreKills = reward("player", 20);
		const endless = reward("player", 0, 25);

		expect(moreKills.state.pendingRewardChoice!.options[2]).toEqual({
			type: "gold",
			amount: 2400,
		});
		expect(endless.state.pendingRewardChoice!.options[2]).toEqual({
			type: "gold",
			amount: 2500,
		});
	});
});
