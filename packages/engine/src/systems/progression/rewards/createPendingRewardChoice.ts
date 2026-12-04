import type { CombatState, HeroState, PendingRewardChoice } from "../../../schemas";
import { createContextRngState } from "../../../core/rng";
import type { ItemId } from "@app/content";

import { createRewardItemOptionInstanceId } from "../../../core/ids";
import { createRandomItemInstance } from "../../items/createRandomItemInstance";
import { getGhostLootTier } from "./getGhostLootTier";

const REWARD_GOLD_AMOUNT = 100;
const ITEM_REWARD_COUNT = 2;

type CreatePendingRewardChoiceInput = {
	runId: string;
	seed: string;
	hero: HeroState;
	zoneNumber: number;
	battleNumber: number;
	combat: Pick<CombatState, "encounterType" | "ghost">;
	pendingRewardChoice: PendingRewardChoice | null;
};

type PendingRewardItemOption = Extract<PendingRewardChoice["options"][number], { type: "item" }>;

export function createPendingRewardChoice(
	input: CreatePendingRewardChoiceInput,
): PendingRewardChoice | null {
	if (input.pendingRewardChoice) {
		return input.pendingRewardChoice;
	}

	if (!grantsPendingRewardChoice(input.combat.encounterType)) {
		return null;
	}

	const profile = getRewardProfile(input);

	const itemOptions: PendingRewardItemOption[] = [];
	const excludedLegendaryItemIds = new Set<ItemId>();

	while (itemOptions.length < ITEM_REWARD_COUNT) {
		const optionIndex = itemOptions.length;
		const itemResult = createRandomItemInstance({
			hero: input.hero,
			instanceId: createRewardItemOptionInstanceId(
				input.runId,
				input.battleNumber,
				optionIndex,
			),
			lootTier: profile.lootTier,
			excludedLegendaryItemIds,
			rngState: createContextRngState(
				input.seed,
				"reward-item",
				input.battleNumber,
				optionIndex,
			),
		});

		itemOptions.push({
			type: "item",
			item: itemResult.value,
		});

		if (itemResult.value.type === "static") {
			excludedLegendaryItemIds.add(itemResult.value.itemId);
		}
	}

	if (itemOptions.length !== ITEM_REWARD_COUNT) {
		throw new Error("Unable to generate item reward options");
	}

	return {
		options: [
			itemOptions[0],
			itemOptions[1],
			{
				type: "gold",
				amount: profile.gold,
			},
		],
	};
}

function getRewardProfile(input: CreatePendingRewardChoiceInput) {
	const gold = REWARD_GOLD_AMOUNT * input.zoneNumber;

	if (input.combat.encounterType === "ghost") {
		const ghost = input.combat.ghost;

		if (!ghost) {
			throw new Error("Ghost reward metadata is required");
		}

		return {
			gold: REWARD_GOLD_AMOUNT * (input.zoneNumber + ghost.kills),
			lootTier: getGhostLootTier(input.zoneNumber, ghost.kills),
		};
	}

	return {
		gold,
		lootTier: input.zoneNumber,
	};
}

function grantsPendingRewardChoice(encounterType: CombatState["encounterType"]): boolean {
	return encounterType === "boss" || encounterType === "ghost";
}
