import { CLASSES_BY_ID, type ClassId } from "@app/content";
import type { ReactNode } from "react";
import { resolveImageUrl } from "../utils/image";
import { DisplayName } from "./DisplayName";

export function HeroIdentity({
	name,
	classId,
	displayName,
	nameTone = "default",
	portraitAdornment,
}: {
	name: string;
	classId: ClassId;
	displayName?: string | null;
	nameTone?: "default" | "primary";
	portraitAdornment?: ReactNode;
}) {
	const heroClass = CLASSES_BY_ID[classId];

	return (
		<div className="flex min-w-0 items-center gap-2">
			<span className="relative shrink-0">
				<img
					src={resolveImageUrl(heroClass.icon)}
					alt={heroClass.name}
					width="40"
					height="40"
					loading="lazy"
					className="border-2 border-bg-elevated bg-bg-base"
				/>
				{portraitAdornment && (
					<span className="absolute -bottom-1 -right-1 flex">{portraitAdornment}</span>
				)}
			</span>
			<div className="grid min-w-0 leading-5">
				<span
					title={name}
					className={`truncate ${nameTone === "primary" ? "text-primary" : "text-text-bright"}`}
				>
					{name}
				</span>
				{displayName && (
					<span title={`@${displayName}`} className="truncate text-text-muted">
						<DisplayName name={displayName} />
					</span>
				)}
			</div>
		</div>
	);
}
