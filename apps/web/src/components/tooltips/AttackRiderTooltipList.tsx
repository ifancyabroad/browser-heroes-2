import type { AttackRider } from "@app/content";
import { Badge } from "../Badge";
import { EffectTooltipGroup } from "./EffectTooltipContent";

type AttackRiderTooltipListProps = {
	riders: readonly AttackRider[];
};

export function AttackRiderTooltipList({ riders }: AttackRiderTooltipListProps) {
	return (
		<ul className="grid gap-1">
			{riders.map((rider, riderIndex) => (
				<AttackRiderTooltipItem key={`${rider.timing}-${riderIndex}`} rider={rider} />
			))}
		</ul>
	);
}

function AttackRiderTooltipItem({ rider }: { rider: AttackRider }) {
	const trigger = rider.timing === "onHit" ? "On hit" : "On crit";

	return (
		<li>
			<EffectTooltipGroup
				effects={rider.effects}
				header={<Badge label={trigger} className="text-primary" />}
			/>
		</li>
	);
}
