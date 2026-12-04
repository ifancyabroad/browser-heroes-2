import type { HeroView } from "@app/engine";
import clsx from "clsx";
import { damageTypeLabels } from "../../presentation/labels";
import { formatDamageSelector } from "../../presentation/damage";
import {
	formatModifierValue,
	getDamageTakenModifierTone,
	getNumericModifierTone,
	getToneTextClassName,
} from "../../presentation/effects";

type DamageAffinity = HeroView["combatStats"]["damageAffinities"]["resistances"][number];
type DamageModifierGroup = HeroView["combatStats"]["damageModifiers"][number];
export type DamageModifierKind = "damageBonus" | "damageReduction";

type DamageAffinityTooltipContentProps = {
	affinity: DamageAffinity;
	affinityLabel: string;
};

export function DamageAffinityTooltipContent({
	affinity,
	affinityLabel,
}: DamageAffinityTooltipContentProps) {
	return (
		<div className="grid gap-2">
			<p className="text-text-label">
				{damageTypeLabels[affinity.damageType]} {affinityLabel}
			</p>

			{(affinity.baseValue || affinity.contributions.length > 0) && (
				<ul className="grid gap-1">
					{affinity.baseValue && <li>Base</li>}
					{affinity.contributions.map((contribution, index) => (
						<li
							key={`${contribution.source.type}-${contribution.operation}-${index}`}
							className="wrap-anywhere"
						>
							{contribution.source.sourceName}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export function DamageModifierTooltipContent({
	modifierGroup,
	kind,
}: {
	modifierGroup: DamageModifierGroup;
	kind: DamageModifierKind;
}) {
	const damageSubject = formatDamageSelector(modifierGroup);

	return (
		<div className="grid gap-2">
			<p className="text-text-label">
				{damageSubject} Damage {kind === "damageReduction" ? "Reduction" : "Bonus"}
			</p>
			<ul className="grid gap-1">
				{modifierGroup.contributions.map(({ source, modifierValue }, index) => (
					<li
						key={`${source.type}-${index}`}
						className="flex items-baseline justify-between gap-3"
					>
						<span className="min-w-0">{source.sourceName}</span>
						<span
							className={clsx(
								"shrink-0 text-right",
								getToneTextClassName(
									kind === "damageReduction"
										? getDamageTakenModifierTone(
												modifierGroup.operation,
												modifierValue,
											)
										: getNumericModifierTone(
												modifierGroup.operation,
												modifierValue,
											),
								),
							)}
						>
							{formatModifierValue(modifierGroup.operation, modifierValue)}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
