import type { Effect } from "@app/content";
import type { ReactNode } from "react";
import { Badge } from "../Badge";
import {
	formatEffect,
	formatSavingThrow,
	formatSavingThrowSuccess,
} from "../../presentation/effects";

export function EffectTooltipContent({
	effect,
	nested = false,
	prefix,
}: {
	effect: Effect;
	nested?: boolean;
	prefix?: ReactNode;
}) {
	if (effect.type !== "savingThrow") {
		return (
			<p>
				{prefix && <>{prefix} </>}
				{formatEffect(effect)}
			</p>
		);
	}

	const success = formatSavingThrowSuccess(effect);
	const save = formatSavingThrow(effect.check);
	const hasNestedSave = effect.effects.some((entry) => entry.effect.type === "savingThrow");
	const header = (
		<>
			{prefix && <>{prefix} </>}
			{nested && "Then "}
			<Badge label={nested ? `Failed ${save}` : save} textTone="bright" />
		</>
	);
	const successOutcome = success && (
		<p>
			<Badge label="On success" textTone="bright" />{" "}
			{hasNestedSave
				? `${save}: ${success.charAt(0).toLowerCase() + success.slice(1)}`
				: success}
		</p>
	);

	return (
		<EffectTooltipGroup
			effects={effect.effects.map((entry) => entry.effect)}
			header={header}
			footer={successOutcome}
			nested
		/>
	);
}

export function EffectTooltipGroup({
	effects,
	header,
	footer,
	nested = false,
}: {
	effects: readonly Effect[];
	header: ReactNode;
	footer?: ReactNode;
	nested?: boolean;
}) {
	if (effects.length === 1) {
		return (
			<div className="grid gap-1">
				<EffectTooltipContent effect={effects[0]} nested={nested} prefix={header} />
				{footer}
			</div>
		);
	}

	return (
		<div className="grid gap-1">
			<p>{header}</p>
			<div className="grid gap-1 border-l-2 border-border-secondary pl-2">
				{effects.map((effect, index) => (
					<EffectTooltipContent key={index} effect={effect} nested={nested} />
				))}
				{footer}
			</div>
		</div>
	);
}
