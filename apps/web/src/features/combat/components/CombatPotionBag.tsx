import { CONSUMABLES_BY_ID, type ConsumableId } from "@app/content";
import type { ConsumableInventoryView } from "@app/engine";
import { Popover } from "radix-ui";
import { useRef, useState } from "react";
import { ActionSlotButton, getRemainingUsesClassName } from "../../../components/ActionBar";
import { ActionTooltipContent } from "../../../components/tooltips/ActionTooltipContent";
import { resolveImageUrl } from "../../../utils/image";
import bagIcon from "../../../assets/images/actions/Loot_66_bag.png";

type PotionSlotsProps = {
	consumables: ConsumableInventoryView;
	availableConsumableIds: ReadonlySet<ConsumableId>;
	onUseConsumable: (id: ConsumableId) => void;
};

const potionIds = [
	"healingPotion",
	"explosivePotion",
	"speedPotion",
	"invisibilityPotion",
] as const;

function PotionSlots({ consumables, availableConsumableIds, onUseConsumable }: PotionSlotsProps) {
	return potionIds.map((id) => {
		const definition = CONSUMABLES_BY_ID[id];
		const potion = consumables[id];
		const available = availableConsumableIds.has(id);
		const reason =
			potion.quantity === 0
				? "No potions remaining."
				: !available
					? "Currently unavailable."
					: "";
		return (
			<ActionSlotButton
				key={id}
				ariaLabel={`Use ${definition.name}`}
				available={available}
				loading={false}
				icon={resolveImageUrl(definition.icon)}
				label={`${potion.quantity}/${potion.maxCarry}`}
				labelClassName={getRemainingUsesClassName(potion.quantity, potion.maxCarry)}
				tooltip={
					<ActionTooltipContent
						title={definition.name}
						detail={`${definition.description}${reason ? ` ${reason}` : ""}`}
					/>
				}
				onClick={() => onUseConsumable(id)}
			/>
		);
	});
}

export function CombatPotionBag({ disabled, ...props }: PotionSlotsProps & { disabled: boolean }) {
	const [open, setOpen] = useState(false);
	const contentRef = useRef<HTMLDivElement>(null);
	if (disabled && open) {
		setOpen(false);
	}
	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<div className="contents md:relative md:block md:size-20 md:shrink-0">
				<Popover.Trigger asChild>
					<button
						type="button"
						aria-label="Open potion bag"
						title="Potions"
						disabled={disabled}
						className="flex size-16 shrink-0 items-center justify-center border-2 border-border-bright bg-bg-panel text-text-bright outline-2 outline-bg-base enabled:cursor-pointer enabled:hover:border-primary disabled:cursor-not-allowed disabled:border-border-secondary disabled:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:size-20 md:outline-4"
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
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						contentRef.current?.focus();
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
