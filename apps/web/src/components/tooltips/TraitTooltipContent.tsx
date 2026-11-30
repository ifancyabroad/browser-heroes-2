import type { HeroView } from "@app/engine";
import { traitDescriptions, traitLabels } from "../../presentation/labels";

type DerivedTrait = HeroView["combatStats"]["traits"][number];

export function TraitTooltipContent({ trait }: { trait: DerivedTrait }) {
	return (
		<div className="grid gap-2">
			<p className="text-text-label">{traitLabels[trait.trait]}</p>
			{trait.contributions.length > 0 && (
				<ul className="grid gap-1">
					{trait.contributions.map(({ source }, index) => (
						<li
							key={`${source.type}-${index}`}
							className="flex items-baseline justify-between gap-3"
						>
							<span className="min-w-0 wrap-anywhere">{source.sourceName}</span>
							<span className="shrink-0 text-success">Granted</span>
						</li>
					))}
				</ul>
			)}
			<p>{traitDescriptions[trait.trait]}</p>
		</div>
	);
}
