import { CLASSES_BY_ID } from "@app/content";
import type {
	GetGhostHistoryQuery,
	GetRunHistoryQuery,
	GhostHistoryEntryView,
	RunHistoryEntryView,
} from "@app/shared";
import { IconBan, IconStar } from "@tabler/icons-react";

import {
	DataTable,
	DataTableCell,
	DataTableHeader,
	DataTableHeading,
	DataTableRow,
	DataTableRowAction,
	SortableDataTableHeading,
} from "../../../components/DataTable";
import { HeroIdentity } from "../../../components/HeroIdentity";
import { PortraitBadge } from "../../../components/PortraitBadge";
import { formatDisplayDate } from "../../../utils/date";

type SortProps<TSort extends string> = {
	sort: TSort;
	direction: "asc" | "desc";
	onSort: (sort: TSort) => void;
};

export function RunHistoryTable({
	entries,
	sort,
	direction,
	onSort,
	onSelectRun,
}: {
	entries: RunHistoryEntryView[];
	onSelectRun: (runId: string) => void;
} & SortProps<GetRunHistoryQuery["sort"]>) {
	return (
		<DataTable tableClassName="sm:min-w-224">
			<colgroup>
				<col />
				<col className="w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-28" />
				<col className="hidden sm:table-column sm:w-48" />
			</colgroup>
			<DataTableHeader>
				<SortableDataTableHeading
					label="HERO"
					sortKey="heroName"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
				/>
				<SortableDataTableHeading
					label="KILLS"
					sortKey="kills"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					numeric
				/>
				<DataTableHeading numeric hideOnMobile>
					ZONE
				</DataTableHeading>
				<SortableDataTableHeading
					label="DAY"
					sortKey="day"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					numeric
					hideOnMobile
				/>
				<DataTableHeading hideOnMobile>STATUS</DataTableHeading>
				<SortableDataTableHeading
					label="COMPLETED"
					sortKey="completedAt"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					hideOnMobile
				/>
			</DataTableHeader>
			<tbody>
				{entries.map((entry) => (
					<DataTableRow key={entry.runId} onSelect={() => onSelectRun(entry.runId)}>
						<DataTableCell>
							<DataTableRowAction label={`Inspect hero ${entry.heroName}`}>
								<HeroIdentity
									name={entry.heroName}
									classId={entry.classId}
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
						<DataTableCell hideOnMobile>{entry.status.toUpperCase()}</DataTableCell>
						<DataTableCell hideOnMobile>
							{formatDisplayDate(entry.completedAt)}
						</DataTableCell>
					</DataTableRow>
				))}
			</tbody>
		</DataTable>
	);
}

export function GhostHistoryTable({
	entries,
	sort,
	direction,
	onSort,
	onSelectRun,
}: {
	entries: GhostHistoryEntryView[];
	onSelectRun: (runId: string) => void;
} & SortProps<GetGhostHistoryQuery["sort"]>) {
	return (
		<DataTable tableClassName="sm:min-w-244">
			<colgroup>
				<col />
				<col className="w-24" />
				<col className="hidden sm:table-column sm:w-24" />
				<col className="hidden sm:table-column sm:w-28" />
				<col className="hidden sm:table-column sm:w-48" />
				<col className="hidden sm:table-column sm:w-48" />
			</colgroup>
			<DataTableHeader>
				<SortableDataTableHeading
					label="GHOST"
					sortKey="name"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
				/>
				<SortableDataTableHeading
					label="KILLS"
					sortKey="kills"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					numeric
				/>
				<DataTableHeading numeric hideOnMobile>
					ZONE
				</DataTableHeading>
				<SortableDataTableHeading
					label="STATUS"
					sortKey="status"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					hideOnMobile
				/>
				<DataTableHeading hideOnMobile>BANISHED BY</DataTableHeading>
				<SortableDataTableHeading
					label="UPDATED"
					sortKey="updatedAt"
					activeSort={sort}
					direction={direction}
					onSort={onSort}
					hideOnMobile
				/>
			</DataTableHeader>
			<tbody>
				{entries.map((entry) => (
					<DataTableRow
						key={entry.ghostId}
						onSelect={() => onSelectRun(entry.sourceRunId)}
					>
						<DataTableCell>
							<DataTableRowAction label={`Inspect hero ${entry.name}`}>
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
						<DataTableCell hideOnMobile>
							{formatDisplayDate(entry.updatedAt)}
						</DataTableCell>
					</DataTableRow>
				))}
			</tbody>
		</DataTable>
	);
}
