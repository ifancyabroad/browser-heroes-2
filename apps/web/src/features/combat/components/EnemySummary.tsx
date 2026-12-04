import type { CombatState } from "@app/engine";
import { IconSkull } from "@tabler/icons-react";
import { Badge } from "../../../components/Badge";
import { ResourceBar } from "../../../components/ResourceBar";
import { ActiveEffectsRow } from "./ActiveEffectsRow";

export function EnemySummary({ combat }: { combat: CombatState }) {
	const { enemy, encounterType, ghost } = combat;

	return (
		<section className="grid min-w-0 content-start gap-2" aria-label="Enemy">
			<h2 className="flex min-h-7 min-w-0 items-center gap-2">
				<span className="truncate text-text-bright" title={enemy.name}>
					{enemy.name}
				</span>{" "}
				{encounterType === "boss" && (
					<Badge
						variant="muted"
						textTone="bright"
						className="flex shrink-0 items-center gap-1"
						label={
							<>
								<IconSkull className="size-4" aria-hidden="true" />
								Boss
							</>
						}
					/>
				)}
				{ghost && (
					<Badge
						variant="muted"
						textTone="bright"
						className="shrink-0 whitespace-nowrap"
						label={`${ghost.kills} ${ghost.kills === 1 ? "kill" : "kills"}`}
					/>
				)}
			</h2>
			<ResourceBar
				className="md:max-w-80"
				label="HP"
				value={`${enemy.currentHp}/${enemy.maxHp}`}
				tone="hp"
				fillPercent={(enemy.currentHp / enemy.maxHp) * 100}
				animateChanges
			/>
			<ActiveEffectsRow effects={enemy.activeEffects} label="Enemy active effects" />
		</section>
	);
}
