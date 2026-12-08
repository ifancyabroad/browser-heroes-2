import type { ConsumableId, EquipmentSlot } from "@app/content";
import {
	selectAvailableActions,
	selectTownView,
	type EngineAction,
	type TownShopSlotView,
} from "@app/engine";
import type { RunView } from "@app/shared";
import { useState } from "react";
import { EquipmentReplacementModal } from "../../../components/EquipmentReplacementModal";
import { Button } from "../../../components/Button";
import { TownShopGrid } from "./TownShopGrid";
import { GameNavigation } from "../../../components/GameNavigation";
import { GameLayout } from "../../../components/GameLayout";
import { GameMainPanel, GamePanelContainer } from "../../../components/GameMainPanel";
import { HeroSummary } from "../../hero";
import { getEngineErrorMessage, useApplyRunAction } from "../../runs";
import { useErrorModalStore } from "../../../stores/errorModalStore";
import { TownHub } from "./TownHub";
import { TownPotions } from "./TownPotions";
import { useWorldLog, WorldLogPanel } from "../../worldLog";

type TownViewProps = {
	run: RunView;
};

export function TownView({ run }: TownViewProps) {
	const [replacementSlot, setReplacementSlot] = useState<TownShopSlotView | null>(null);
	const worldLog = useWorldLog();
	const applyRunAction = useApplyRunAction();
	const showError = useErrorModalStore((state) => state.showError);
	const townView = selectTownView(run.state);
	const availableActions = selectAvailableActions(run.state);
	const availableActionTypes = new Set(availableActions.map((action) => action.type));

	if (!townView) {
		return <p>Town state is unavailable.</p>;
	}

	async function submitAction(
		action: EngineAction,
		fallbackErrorMessage: string,
	): Promise<boolean> {
		if (applyRunAction.isPending) {
			return false;
		}
		try {
			const { result } = await applyRunAction.mutateAsync({
				runId: run.id,
				action,
			});
			if (!result.ok) {
				showError(getEngineErrorMessage(result.error));
				return false;
			}
			return true;
		} catch {
			showError(fallbackErrorMessage);
			return false;
		}
	}

	function handleBuy(slot: TownShopSlotView) {
		if (slot.purchased || !slot.canAfford || applyRunAction.isPending) {
			return;
		}

		const automaticDestination = slot.equipmentPlacement.automaticDestination;

		if (!automaticDestination) {
			setReplacementSlot(slot);
			return;
		}

		submitAction(
			{
				type: "BUY_ITEM",
				shopSlotId: slot.id,
				equipmentSlot: automaticDestination.equipmentSlot,
			},
			"Unable to buy that item. Please try again.",
		);
	}

	async function handleConfirmReplacement(equipmentSlot: EquipmentSlot) {
		if (!replacementSlot) {
			return;
		}

		const applied = await submitAction(
			{
				type: "BUY_ITEM",
				shopSlotId: replacementSlot.id,
				equipmentSlot,
			},
			"Unable to buy that item. Please try again.",
		);
		if (applied) {
			setReplacementSlot(null);
		}
	}

	function handleRest() {
		submitAction(
			{
				type: "REST_AT_TOWN",
			},
			"Unable to rest. Please try again.",
		);
	}

	function handleReroll() {
		submitAction(
			{
				type: "REROLL_SHOP",
			},
			"Unable to reroll the shop. Please try again.",
		);
	}

	function handleLockChange(slot: TownShopSlotView, locked: boolean) {
		if (slot.purchased || applyRunAction.isPending) {
			return;
		}

		submitAction(
			{
				type: "SET_SHOP_LOCK",
				shopSlotId: slot.id,
				locked,
			},
			"Unable to update that shop lock. Please try again.",
		);
	}

	function handleBuyConsumable(consumableType: ConsumableId) {
		submitAction(
			{
				type: "BUY_CONSUMABLE",
				consumableType,
				quantity: 1,
			},
			"Unable to buy that consumable. Please try again.",
		);
	}

	function handleEnterCombat() {
		submitAction(
			{
				type: "ENTER_COMBAT",
			},
			"Unable to enter the battle. Please try again.",
		);
	}

	const canRest = availableActionTypes.has("REST_AT_TOWN");
	return (
		<GameLayout>
			<GameMainPanel>
				<header className="shrink-0">
					<GamePanelContainer className="py-3">
						<GameNavigation gold={townView.gold} />
					</GamePanelContainer>
				</header>
				<div className="min-h-0 flex-1 overflow-y-auto">
					<GamePanelContainer className="flex min-h-full flex-col gap-6">
						<div className="flex flex-1 flex-col gap-6 md:grid md:grid-cols-[20rem_minmax(0,1fr)] md:items-start">
							{/* Flatten the sidebar on mobile so equipment can sit before utility potions. */}
							<div className="contents md:sticky md:top-0 md:grid md:gap-3">
								<div className="grid gap-4">
									<HeroSummary run={run} />
									<dl
										className="flex min-w-0 gap-2 whitespace-nowrap"
										aria-label="Run"
									>
										{[
											{ label: "Level", value: run.state.hero.level },
											{ label: "Zone", value: townView.zoneNumber },
											{ label: "Battle", value: run.state.battleNumber },
											{ label: "Day", value: run.state.day },
										].map(({ label, value }) => (
											<div key={label} className="flex shrink-0 gap-2">
												<dt className="text-text-label">{label}</dt>
												<dd className="text-text-bright">{value}</dd>
											</div>
										))}
									</dl>
									<TownHub
										town={townView}
										isPending={applyRunAction.isPending}
										canEnterCombat={availableActionTypes.has("ENTER_COMBAT")}
										canRest={canRest}
										onRest={handleRest}
										onBuyConsumable={handleBuyConsumable}
										onContinue={handleEnterCombat}
									/>
								</div>
								<div className="order-2 md:order-none">
									<div className="mb-6 flex items-center gap-3 md:hidden">
										<span
											className="h-0.5 flex-1 bg-border-secondary"
											aria-hidden="true"
										/>
										<h2 className="shrink-0 text-text-bright">POTIONS</h2>
										<span
											className="h-0.5 flex-1 bg-border-secondary"
											aria-hidden="true"
										/>
									</div>
									<TownPotions
										consumables={townView.consumables}
										isPending={applyRunAction.isPending}
										onBuyConsumable={handleBuyConsumable}
									/>
								</div>
							</div>
							<section aria-label="Shop" className="order-1 min-w-0 md:order-none">
								<div className="mb-6 flex items-center gap-3 md:hidden">
									<span
										className="h-0.5 flex-1 bg-border-secondary"
										aria-hidden="true"
									/>
									<h2 className="shrink-0 text-text-bright">EQUIPMENT</h2>
									<span
										className="h-0.5 flex-1 bg-border-secondary"
										aria-hidden="true"
									/>
								</div>
								<TownShopGrid
									shopSlots={townView.shopSlots}
									isPending={applyRunAction.isPending}
									onBuy={handleBuy}
									onLockChange={handleLockChange}
								/>
								<div className="pointer-events-none sticky bottom-0 z-20 flex justify-end py-3">
									<Button
										type="button"
										variant="primary"
										className="pointer-events-auto tabular-nums"
										disabled={
											applyRunAction.isPending ||
											!availableActionTypes.has("REROLL_SHOP")
										}
										onClick={handleReroll}
									>
										Reroll {townView.rerollCost}g
									</Button>
								</div>
							</section>
						</div>
						<WorldLogPanel {...worldLog} />
					</GamePanelContainer>
				</div>
			</GameMainPanel>
			{replacementSlot && (
				<EquipmentReplacementModal
					item={replacementSlot.item}
					destinations={replacementSlot.equipmentPlacement.destinations}
					isPending={applyRunAction.isPending}
					onCancel={() => setReplacementSlot(null)}
					onConfirm={handleConfirmReplacement}
				/>
			)}
		</GameLayout>
	);
}
