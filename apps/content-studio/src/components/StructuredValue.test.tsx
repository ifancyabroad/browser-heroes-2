import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { AttackRider } from "@app/content";
import { StructuredValue } from "./StructuredValue";

describe("structured mechanics", () => {
	it("uses the behaviour view for riders nested inside generic combat data", () => {
		const attackRiders: AttackRider[] = [
			{
				timing: "onHit",
				effects: [
					{
						type: "savingThrow",
						target: "enemy",
						check: {
							attribute: "constitution",
							dc: { base: 8, bonus: 0, includeProficiency: false },
						},
						effects: [
							{
								onSuccess: "noEffect",
								effect: {
									type: "applyStatus",
									target: "enemy",
									statusId: "silenced",
									duration: { unit: "turns", value: 2 },
								},
							},
						],
					},
				],
			},
		];
		render(<StructuredValue value={{ combat: { attack: { attackRiders } } }} />);
		const trigger = screen.getByRole("region", { name: "On hit" });
		const save = within(trigger).getByRole("region", { name: "Constitution saving throw" });
		const failed = within(save).getByRole("group", { name: "On failed save" });
		expect(within(failed).getByText("Apply silenced.")).toBeInTheDocument();
		expect(within(failed).getByText("2 turns")).toBeInTheDocument();
	});

	it("preserves unknown fields, zero values, false values, and non-string discriminators", () => {
		render(
			<StructuredValue
				value={{ type: 0, customData: { enabled: false, amount: 0 }, extra: [] }}
			/>,
		);
		expect(screen.getAllByText("0")).toHaveLength(2);
		expect(screen.getByText("No")).toBeInTheDocument();
		expect(screen.getByText("None")).toBeInTheDocument();
		expect(screen.getByRole("region", { name: "Custom Data" })).toBeInTheDocument();
	});

	it("does not omit additional properties on duration-like objects", () => {
		render(
			<StructuredValue
				value={{ duration: { unit: "turns", value: 2, customNote: "Preserve this" } }}
			/>,
		);
		expect(screen.getByText("Preserve this")).toBeInTheDocument();
		expect(screen.getByText("turns")).toBeInTheDocument();
	});
});
