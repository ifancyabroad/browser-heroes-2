import { CLASSES_BY_ID } from "@app/content";
import type { GhostHallOfFameEntryView, HeroHallOfFameEntryView } from "@app/shared";
import { IconBan, IconStar } from "@tabler/icons-react";

import {
	DataTable,
	DataTableCell,
	DataTableHeader,
	DataTableHeading,
	DataTableRow,
	DataTableRowAction,
} from "../../../components/DataTable";
import { HeroIdentity } from "../../../components/HeroIdentity";
import { PortraitBadge } from "../../../components/PortraitBadge";
import { formatDisplayDate } from "../../../utils/date";

export function HeroHallOfFameTable(props: {
	entries: HeroHallOfFameEntryView[];
	onSelectRun: (runId: string) => void;
}) {
	return (
		<DataTable tableClassName="sm:min-w-248">
			<colgroup>
				<col className="w-12 sm:w-16" />
				<col />
				<col className="w-16 sm:w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-40" />
				<col className="hidden sm:table-column sm:w-48" />
			</colgroup>
			<DataTableHeader>
				<DataTableHeading numeric>RANK</DataTableHeading>
				<DataTableHeading>HERO</DataTableHeading>
				<DataTableHeading numeric>KILLS</DataTableHeading>
				<DataTableHeading numeric hideOnMobile>
					ZONE
				</DataTableHeading>
				<DataTableHeading numeric hideOnMobile>
					DAY
				</DataTableHeading>
				<DataTableHeading hideOnMobile>SLAIN BY</DataTableHeading>
				<DataTableHeading hideOnMobile>COMPLETED</DataTableHeading>
			</DataTableHeader>
			<tbody>
				{props.entries.map((entry) => (
					<DataTableRow
						key={entry.runId}
						highlighted={entry.isCurrentUser}
						onSelect={() => props.onSelectRun(entry.runId)}
					>
						<DataTableCell numeric>{entry.rank}</DataTableCell>
						<DataTableCell>
							<DataTableRowAction
								label={`Inspect hero ${entry.heroName}${entry.displayName ? ` owned by @${entry.displayName}` : ""}`}
							>
								<HeroIdentity
									name={entry.heroName}
									classId={entry.classId}
									displayName={entry.displayName}
									nameTone={entry.isCurrentUser ? "primary" : "default"}
									portraitAdornment={
										entry.mode === "dailyChallenge" ? (
											<PortraitBadge label="Daily Challenge">
												<IconStar className="text-primary" />
											</PortraitBadge>
										) : undefined
									}
								/>
							</DataTableRowAction>
						</DataTableCell>
						<DataTableCell numeric>{entry.kills}</DataTableCell>
						<DataTableCell numeric hideOnMobile>
							{entry.zoneNumber}
						</DataTableCell>
						<DataTableCell numeric hideOnMobile>
							{entry.day}
						</DataTableCell>
						<DataTableCell hideOnMobile>
							<span className="block whitespace-normal break-words leading-5">
								{entry.slainBy?.name ?? "—"}
							</span>
						</DataTableCell>
						<DataTableCell hideOnMobile>
							{formatDisplayDate(entry.completedAt)}
						</DataTableCell>
					</DataTableRow>
				))}
			</tbody>
		</DataTable>
	);
}

export function GhostHallOfFameTable({
	entries,
	onSelectRun,
}: {
	entries: GhostHallOfFameEntryView[];
	onSelectRun: (runId: string) => void;
}) {
	return (
		<DataTable tableClassName="sm:min-w-208">
			<colgroup>
				<col className="w-12 sm:w-16" />
				<col />
				<col className="w-16 sm:w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-28" />
				<col className="hidden sm:table-column sm:w-48" />
			</colgroup>
			<DataTableHeader>
				<DataTableHeading numeric>RANK</DataTableHeading>
				<DataTableHeading>GHOST</DataTableHeading>
				<DataTableHeading numeric>KILLS</DataTableHeading>
				<DataTableHeading numeric hideOnMobile>
					ZONE
				</DataTableHeading>
				<DataTableHeading hideOnMobile>STATUS</DataTableHeading>
				<DataTableHeading hideOnMobile>BANISHED BY</DataTableHeading>
			</DataTableHeader>
			<tbody>
				{entries.map((entry) => (
					<DataTableRow
						key={entry.ghostId}
						highlighted={entry.isCurrentUser}
						onSelect={() => onSelectRun(entry.sourceRunId)}
					>
						<DataTableCell numeric>{entry.rank}</DataTableCell>
						<DataTableCell>
							<DataTableRowAction
								label={`Inspect hero ${entry.name}${entry.displayName ? ` owned by @${entry.displayName}` : ""}`}
							>
								<HeroIdentity
									name={entry.name}
									classId={entry.classId}
									portraitAdornment={
										entry.status === "banished" ? (
											<PortraitBadge label="Banished">
												<IconBan className="text-error" />
											</PortraitBadge>
										) : undefined
									}
									displayName={entry.displayName}
									nameTone={entry.isCurrentUser ? "primary" : "default"}
								/>
							</DataTableRowAction>
						</DataTableCell>
						<DataTableCell numeric>{entry.kills}</DataTableCell>
						<DataTableCell numeric hideOnMobile>
							{entry.encounterLevel}
						</DataTableCell>
						<DataTableCell hideOnMobile>{entry.status.toUpperCase()}</DataTableCell>
						<DataTableCell hideOnMobile>
							{entry.banishedBy ? (
								<span className="block whitespace-normal break-words leading-5">
									{entry.banishedBy.heroName} the{" "}
									{CLASSES_BY_ID[entry.banishedBy.classId].name}
								</span>
							) : (
								"—"
							)}
						</DataTableCell>
					</DataTableRow>
				))}
			</tbody>
		</DataTable>
	);
}
