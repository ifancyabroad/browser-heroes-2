import type { AttackRider } from "@app/content";
import { Badge } from "../Badge";
import { formatEffect } from "../../presentation/effects";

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
	const effects = rider.effects.map(formatEffect).join(" ");

	return (
		<li>
			<Badge label={trigger} className="text-primary" /> <span>{effects}</span>
		</li>
	);
}
