import { CONSUMABLES_BY_ID, type ConsumableId } from "@app/content";
import type { ConsumableInventoryView } from "@app/engine";
import { Popover } from "radix-ui";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ActionSlotButton, getRemainingUsesClassName } from "../../../components/ActionBar";
import { ActionTooltipContent } from "../../../components/tooltips/ActionTooltipContent";
import { resolveImageUrl } from "../../../utils/image";
import bagIcon from "../../../assets/images/actions/Loot_66_bag.png";

type PotionSlotsProps = {
	consumables: ConsumableInventoryView;
	availableConsumableIds: ReadonlySet<ConsumableId>;
	isPending: boolean;
	onUseConsumable: (id: ConsumableId) => void;
};

const potionIds = [
	"healingPotion",
	"explosivePotion",
	"speedPotion",
	"invisibilityPotion",
] as const;

function PotionSlots({
	consumables,
	availableConsumableIds,
	isPending,
	onUseConsumable,
}: PotionSlotsProps) {
	return potionIds.map((id) => {
		const definition = CONSUMABLES_BY_ID[id];
		const potion = consumables[id];
		const available = availableConsumableIds.has(id);
		return (
			<ActionSlotButton
				key={id}
				ariaLabel={`Use ${definition.name}`}
				available={available}
				loading={isPending}
				icon={resolveImageUrl(definition.icon)}
				label={`${potion.quantity}/${potion.maxCarry}`}
				labelClassName={getRemainingUsesClassName(potion.quantity, potion.maxCarry)}
				tooltip={
					<ActionTooltipContent
						title={definition.name}
						detail={definition.description ?? ""}
					/>
				}
				onClick={() => onUseConsumable(id)}
			/>
		);
	});
}

export function CombatPotionBag(props: PotionSlotsProps) {
	const [open, setOpen] = useState(false);
	const contentRef = useRef<HTMLDivElement>(null);
	const openedByHover = useRef(false);
	const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	function cancelClose() {
		clearTimeout(closeTimer.current);
	}

	useEffect(() => cancelClose, []);

	function handlePointerEnter(event: PointerEvent) {
		if (event.pointerType !== "mouse") {
			return;
		}
		cancelClose();
		if (!open) {
			openedByHover.current = true;
			setOpen(true);
		}
	}

	function handlePointerLeave(event: PointerEvent) {
		if (event.pointerType !== "mouse" || !openedByHover.current) {
			return;
		}
		cancelClose();
		closeTimer.current = setTimeout(() => {
			// Keyboard navigation into the potions takes precedence over hover dismissal.
			if (!contentRef.current?.contains(document.activeElement)) {
				setOpen(false);
			}
		}, 250);
	}

	return (
		<Popover.Root
			open={open}
			onOpenChange={(nextOpen) => {
				if (nextOpen) {
					openedByHover.current = false;
				}
				setOpen(nextOpen);
			}}
		>
			<div className="contents md:relative md:block md:size-20 md:shrink-0">
				<Popover.Trigger asChild>
					<button
						type="button"
						aria-label="Open potion bag"
						onPointerEnter={handlePointerEnter}
						onPointerLeave={handlePointerLeave}
						title="Potions"
						className="flex size-16 shrink-0 cursor-pointer items-center justify-center border-2 border-border-bright bg-bg-panel text-text-bright outline-2 outline-bg-base hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:size-20 md:outline-4"
					>
						<img src={bagIcon} alt="" className="size-full object-cover" />
					</button>
				</Popover.Trigger>
				{/* Keep the custom anchor after the trigger: bar-wide on mobile, bag-sized on desktop. */}
				<Popover.Anchor asChild>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 top-0 h-0 md:h-20"
					/>
				</Popover.Anchor>
			</div>
			<Popover.Portal>
				<Popover.Content
					ref={contentRef}
					onPointerEnter={handlePointerEnter}
					onPointerLeave={handlePointerLeave}
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						if (!openedByHover.current) {
							contentRef.current?.focus();
						}
					}}
					onCloseAutoFocus={(event) => {
						cancelClose();
						if (openedByHover.current) {
							event.preventDefault();
						}
						openedByHover.current = false;
					}}
					aria-label="Potions"
					side="top"
					align="center"
					sideOffset={12}
					collisionPadding={8}
					className="z-40 flex max-w-[calc(100vw-1rem)] flex-wrap justify-center gap-1 bg-bg-base p-1 outline-none md:gap-2"
				>
					<PotionSlots
						{...props}
						onUseConsumable={(id) => {
							setOpen(false);
							props.onUseConsumable(id);
						}}
					/>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
