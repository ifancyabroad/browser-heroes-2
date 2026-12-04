import { describe, expect, it } from "vitest";

import { createTestCombat } from "../test/createTestCombat";
import { combatStateSchema } from "./combatState.schema";
import { ghostMetadataSchema } from "./ghostMetadata.schema";

const ghost = {
	username: "Owner",
	source: "player" as const,
	kills: 16,
};

describe("ghost metadata", () => {
	it("requires complete metadata for ghost combats", () => {
		const combat = { ...createTestCombat(), encounterType: "ghost", ghost };

		expect(combatStateSchema.safeParse(combat).success).toBe(true);
		expect(combatStateSchema.safeParse({ ...combat, ghost: null }).success).toBe(false);
		expect(
			combatStateSchema.safeParse({ ...combat, ghost: { source: "player" } }).success,
		).toBe(false);
	});

	it("keeps ghost metadata null for ordinary encounters", () => {
		const combat = createTestCombat();

		expect(combatStateSchema.safeParse(combat).success).toBe(true);
		expect(combatStateSchema.safeParse({ ...combat, ghost }).success).toBe(false);
	});

	it("rejects nonzero system kills instead of silently changing them", () => {
		expect(ghostMetadataSchema.safeParse({ ...ghost, source: "system" }).success).toBe(false);
		expect(
			ghostMetadataSchema.safeParse({ ...ghost, source: "system", kills: 0 }).success,
		).toBe(true);
	});
});
