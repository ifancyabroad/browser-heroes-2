import { CONSUMABLES_BY_ID, type ConsumableId } from "@app/content";
import type { TownView } from "@app/engine";
import { Button } from "../../../components/Button";
import { Tooltip } from "../../../components/Tooltip";
import { resolveImageUrl } from "../../../utils/image";

type TownPotionsProps = {
	consumables: TownView["consumables"];
	isPending: boolean;
	onBuyConsumable: (id: ConsumableId) => void;
};

const utilityPotions = [
	{ id: "explosivePotion", name: "Explosive" },
	{ id: "speedPotion", name: "Speed" },
	{ id: "invisibilityPotion", name: "Invisibility" },
] as const;

export function TownPotions({ consumables, isPending, onBuyConsumable }: TownPotionsProps) {
	return (
		<section aria-label="Utility potions" className="grid gap-3">
			{utilityPotions.map(({ id, name }) => {
				const potion = consumables[id];
				const definition = CONSUMABLES_BY_ID[id];
				const detail = (
					<div className="grid gap-2">
						<p className="text-text-bright">{definition.name}</p>
						<p>{definition.description}</p>
					</div>
				);
				return (
					<article
						key={id}
						aria-label={definition.name}
						className="grid min-h-18 grid-cols-[2.5rem_minmax(0,1fr)_auto_auto] items-center gap-2 border-2 border-border bg-bg-panel p-2"
					>
						<Tooltip content={detail} placement="bottom" className="w-10">
							<img
								src={resolveImageUrl(definition.icon)}
								alt={`${definition.name}: details`}
								className="size-10 object-contain"
							/>
						</Tooltip>
						<div className="min-w-0">
							<p className="truncate text-text-bright">{name}</p>
							<p
								className={`tabular-nums ${potion.canAfford ? "text-text" : "text-error"}`}
							>
								{potion.price}g
							</p>
						</div>
						<span
							className={`mr-2 text-right tabular-nums ${potion.quantity >= potion.maxCarry ? "text-text-bright" : "text-text"}`}
							aria-label={`${potion.quantity} of ${potion.maxCarry} carried`}
						>
							{potion.quantity}/{potion.maxCarry}
						</span>
						<Button
							type="button"
							className="min-h-11"
							aria-label={`Buy ${definition.name}`}
							disabled={isPending || !potion.canBuy}
							onClick={() => onBuyConsumable(id)}
						>
							Buy
						</Button>
					</article>
				);
			})}
		</section>
	);
}
