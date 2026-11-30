import type { HeroView } from "@app/engine";
import { traitLabels } from "../presentation/labels";
import { Badge } from "./Badge";
import { Tooltip } from "./Tooltip";
import { TraitTooltipContent } from "./tooltips/TraitTooltipContent";

type DerivedTrait = HeroView["combatStats"]["traits"][number];

export function TraitList({ traits }: { traits: readonly DerivedTrait[] }) {
	return (
		<ul className="flex flex-wrap gap-1">
			{traits.map((trait) => (
				<li key={trait.trait} className="flex min-w-0 max-w-full">
					<Tooltip
						content={<TraitTooltipContent trait={trait} />}
						contentClassName="w-64 max-w-[calc(100vw-1rem)]"
						className="!flex min-w-0 max-w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
					>
						<Badge
							label={traitLabels[trait.trait]}
							variant="muted"
							textTone="bright"
							className="block"
						/>
					</Tooltip>
				</li>
			))}
		</ul>
	);
}
