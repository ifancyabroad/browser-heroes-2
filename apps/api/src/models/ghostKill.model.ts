import { Schema, model } from "mongoose";

const ghostKillSchema = new Schema({
	ghostId: { type: Schema.Types.ObjectId, required: true, ref: "Ghost" },
	defeatedRunId: { type: Schema.Types.ObjectId, required: true, ref: "Run" },
	occurredAt: { type: Date, required: true },
});

ghostKillSchema.index({ defeatedRunId: 1 }, { unique: true });
ghostKillSchema.index({ ghostId: 1, occurredAt: 1 });

export const GhostKillModel = model("GhostKill", ghostKillSchema);
