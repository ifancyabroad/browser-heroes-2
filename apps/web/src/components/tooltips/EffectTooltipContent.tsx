import type { Effect } from "@app/content";
import type { ReactNode } from "react";
import { Badge } from "../Badge";
import {
	formatEffect,
	formatSavingThrow,
	formatSavingThrowSuccess,
} from "../../presentation/effects";

export function EffectTooltipContent({ effect, prefix }: { effect: Effect; prefix?: ReactNode }) {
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
	const header = (
		<>
			{prefix && <>{prefix} </>}
			<Badge label={save} textTone="bright" />
		</>
	);
	const successOutcome = success && (
		<p>
			<Badge label="On success" textTone="bright" /> {success}
		</p>
	);

	return (
		<EffectTooltipGroup
			effects={effect.effects.map((entry) => entry.effect)}
			header={header}
			footer={successOutcome}
		/>
	);
}

export function EffectTooltipGroup({
	effects,
	header,
	footer,
}: {
	effects: readonly Effect[];
	header: ReactNode;
	footer?: ReactNode;
}) {
	if (effects.length === 1) {
		return (
			<div className="grid gap-1">
				<EffectTooltipContent effect={effects[0]} prefix={header} />
				{footer}
			</div>
		);
	}

	return (
		<div className="grid gap-1">
			<p>{header}</p>
			<div className="grid gap-1 border-l-2 border-border-secondary pl-2">
				{effects.map((effect, index) => (
					<EffectTooltipContent key={index} effect={effect} />
				))}
				{footer}
			</div>
		</div>
	);
}
