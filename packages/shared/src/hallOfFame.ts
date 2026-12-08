import { classIdSchema, type ClassId, type Zone } from "@app/content";
import { z } from "zod";
import type { RunMode, RunSlainByView } from "./runs";
import type { GhostBanisherView } from "./ghosts";

export const getHeroHallOfFameQuerySchema = z.object({
	season: z.coerce.number().int().min(1).optional(),
	classId: classIdSchema.optional(),
	userOnly: z.enum(["true", "false"]).optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const getGhostHallOfFameQuerySchema = getHeroHallOfFameQuerySchema.extend({
	status: z.literal("active").optional(),
});

export type GetHeroHallOfFameQuery = z.infer<typeof getHeroHallOfFameQuerySchema>;
export type GetGhostHallOfFameQuery = z.infer<typeof getGhostHallOfFameQuerySchema>;

export interface HeroHallOfFameEntryView {
	rank: number;
	runId: string;
	heroName: string;
	displayName: string | null;
	classId: ClassId;
	level: number;
	zoneNumber: number;
	zone: Zone;
	day: number;
	kills: number;
	status: "dead" | "retired";
	mode: RunMode;
	slainBy: RunSlainByView | null;
	completedAt: string;
	isCurrentUser: boolean;
}

export interface GhostHallOfFameEntryView {
	rank: number;
	ghostId: string;
	sourceRunId: string;
	name: string;
	displayName: string | null;
	classId: ClassId;
	heroLevel: number;
	encounterLevel: number;
	kills: number;
	status: "active" | "banished";
	banishedBy: GhostBanisherView | null;
	isCurrentUser: boolean;
}

export interface HallOfFameResponse<TEntry> {
	entries: TEntry[];
	season: number;
	currentSeason: number;
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export type GetHeroHallOfFameResponse = HallOfFameResponse<HeroHallOfFameEntryView>;
export type GetGhostHallOfFameResponse = HallOfFameResponse<GhostHallOfFameEntryView>;
