import { z } from "zod";

export const ghostMetadataSchema = z
	.object({
		username: z.string(),
		source: z.enum(["player", "system"]),
		kills: z.number().int().nonnegative(),
	})
	.refine((ghost) => ghost.source === "player" || ghost.kills === 0, {
		message: "System ghosts must have zero kills",
		path: ["kills"],
	});

export type GhostMetadata = z.infer<typeof ghostMetadataSchema>;
