import { z } from "zod";
import { outcomeEffectSchema } from "./effect.schema";

export const consumableSchema = z.object({
	id: z.string().nonempty(),
	name: z.string().nonempty(),
	description: z.string().optional(),
	icon: z.string().nonempty(),
	basePrice: z.number().int().positive(),
	// Base-price increase per additional zone: 0 is fixed, 1 scales with the zone.
	priceScaling: z.number().nonnegative(),
	maxCarry: z.number().int().positive(),
	effects: z.array(outcomeEffectSchema).min(1),
});

export type ConsumableEffect = z.infer<typeof outcomeEffectSchema>;
export type ConsumableDefinition = z.infer<typeof consumableSchema>;
export type ConsumableDefinitionInput = z.input<typeof consumableSchema>;
