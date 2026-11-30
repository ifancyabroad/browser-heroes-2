import type { HeroView } from "@app/engine";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "./Tooltip";
import { TraitList } from "./TraitList";

const traits: HeroView["combatStats"]["traits"] = [
	{
		trait: "criticalHitImmunity",
		contributions: [
			{ source: { type: "item", instanceId: "helmet", sourceName: "Test Helmet" } },
			{ source: { type: "feat", featId: "berserker", sourceName: "Test Feat" } },
		],
	},
	{
		trait: "stunImmunity",
		contributions: [
			{ source: { type: "item", instanceId: "armour", sourceName: "Test Armour" } },
		],
	},
	{
		trait: "silenceImmunity",
		contributions: [],
	},
];

describe("TraitList", () => {
	it("renders every trait and exposes its granting sources on keyboard focus", async () => {
		render(<TraitList traits={traits} />, { wrapper: TooltipProvider });

		const list = screen.getByRole("list");
		expect(within(list).getAllByRole("listitem")).toHaveLength(traits.length);
		expect(within(list).getByText("Silence immunity")).toBeInTheDocument();
		const trigger = screen.getByText("Critical hit immunity").parentElement!;
		expect(trigger).toHaveAttribute("tabindex", "0");
		fireEvent.focus(trigger);

		const tooltip = await screen.findByRole("tooltip");
		expect(tooltip).toHaveTextContent("Test Helmet");
		expect(tooltip).toHaveTextContent("Test Feat");
		expect(tooltip).not.toHaveTextContent("Test Armour");
	});
});
