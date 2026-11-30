import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { savingThrowEffectSchema } from "@app/content";
import { EffectTooltipContent } from "./EffectTooltipContent";
import { AttackRiderTooltipList } from "./AttackRiderTooltipList";

const damage = {
	type: "damage",
	target: "enemy",
	dice: "2d8",
	damageType: "cold",
	damageClass: "other",
} as const;

const stun = {
	type: "applyStatus",
	target: "enemy",
	statusId: "stunned",
	duration: { unit: "turns", value: 2 },
} as const;

describe("EffectTooltipContent", () => {
	it("shows the save and success outcome without DC details", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "dexterity", dc: { base: 15, includeProficiency: false } },
			effects: [{ effect: damage, onSuccess: "halfDamage" }],
		});

		render(<EffectTooltipContent effect={effect} />);

		expect(screen.getByText("DEX save")).toBeInTheDocument();
		expect(screen.getByText("DEX save").parentElement).toHaveTextContent(
			"Deal 2d8 cold damage.",
		);
		expect(screen.getByText("On success").parentElement).toHaveTextContent("Half damage.");
		expect(screen.queryByText(/Base DC|Uses your/)).not.toBeInTheDocument();
	});

	it("separates shared-save consequences into paragraphs with one success outcome", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "dexterity", dc: { attribute: "wisdom" } },
			effects: [
				{ effect: { ...damage, damageType: "piercing" }, onSuccess: "halfDamage" },
				{ effect: damage, onSuccess: "halfDamage" },
				{
					effect: {
						type: "modifyStat",
						target: "enemy",
						stat: "initiative",
						value: -3,
						duration: { unit: "turns", value: 3 },
					},
				},
			],
		});

		render(<EffectTooltipContent effect={effect} />);

		expect(screen.getByText("DEX save")).toBeInTheDocument();
		expect(screen.queryByText(/Uses your/)).not.toBeInTheDocument();
		expect(screen.getByText("Deal 2d8 piercing damage.").tagName).toBe("P");
		expect(screen.getByText("Deal 2d8 cold damage.").tagName).toBe("P");
		expect(screen.getByText("Reduce the enemy's Initiative by 3 for 3 turns.").tagName).toBe(
			"P",
		);
		expect(screen.getByText("On success").parentElement).toHaveTextContent(
			"On success Half damage only.",
		);
	});

	it("keeps a nested save inside the outer failure consequences", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "dexterity", dc: { attribute: "wisdom" } },
			effects: [
				{ effect: damage, onSuccess: "halfDamage" },
				{
					effect: {
						type: "savingThrow",
						check: { attribute: "constitution", dc: { attribute: "wisdom" } },
						effects: [{ effect: stun }],
					},
				},
			],
		});

		render(<EffectTooltipContent effect={effect} />);

		expect(screen.getByText("CON save").parentElement).toHaveTextContent(
			"Stun the enemy for 2 turns.",
		);
		expect(screen.getByText("On success").parentElement).toHaveTextContent(
			"On success Half damage only.",
		);
		expect(screen.getByText("On success").parentElement?.parentElement).toBe(
			screen.getByText("Deal 2d8 cold damage.").parentElement,
		);
		expect(screen.getAllByText("On success")).toHaveLength(1);
	});

	it("names the surviving damage type when another damage component is prevented", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "dexterity", dc: { attribute: "wisdom" } },
			effects: [
				{ effect: damage, onSuccess: "halfDamage" },
				{ effect: { ...damage, damageType: "fire" } },
			],
		});

		render(<EffectTooltipContent effect={effect} />);

		expect(screen.getByText("On success").parentElement).toHaveTextContent(
			"Half cold damage only.",
		);
		expect(screen.getByText("Deal 2d8 cold damage.")).toBeInTheDocument();
		expect(screen.getByText("Deal 2d8 fire damage.")).toBeInTheDocument();
	});

	it.each([
		["onHit", "On hit"],
		["onCrit", "On crit"],
	] as const)("places the %s badge beside a single save badge", (timing, trigger) => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "constitution", dc: { attribute: "wisdom" } },
			effects: [{ effect: stun }],
		});

		render(<AttackRiderTooltipList riders={[{ timing, effects: [effect] }]} />);

		expect(screen.getByText(trigger).parentElement).toBe(
			screen.getByText("CON save").parentElement,
		);
		expect(screen.getByText(trigger).parentElement).toHaveTextContent(
			"Stun the enemy for 2 turns.",
		);
		expect(screen.queryByText("On success")).not.toBeInTheDocument();
	});

	it("keeps adjacent trigger/save badges above multiple save consequences", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "constitution", dc: { attribute: "wisdom" } },
			effects: [{ effect: damage, onSuccess: "halfDamage" }, { effect: stun }],
		});

		render(<AttackRiderTooltipList riders={[{ timing: "onHit", effects: [effect] }]} />);

		const header = screen.getByText("On hit").parentElement;
		expect(header).toBe(screen.getByText("CON save").parentElement);
		expect(header).not.toHaveTextContent("Deal 2d8 cold damage.");
		expect(screen.getByText("Deal 2d8 cold damage.").parentElement).toBe(
			screen.getByText("Stun the enemy for 2 turns.").parentElement,
		);
	});

	it("keeps one ordinary rider effect inline and groups multiple ordinary effects", () => {
		render(
			<AttackRiderTooltipList
				riders={[
					{ timing: "onHit", effects: [damage] },
					{ timing: "onCrit", effects: [{ ...damage, damageType: "fire" }, stun] },
				]}
			/>,
		);

		expect(screen.getByText("On hit").parentElement).toHaveTextContent("Deal 2d8 cold damage.");
		expect(screen.getByText("On crit").parentElement).not.toHaveTextContent(
			"Deal 2d8 fire damage.",
		);
		expect(screen.getByText("Deal 2d8 fire damage.").parentElement).toBe(
			screen.getByText("Stun the enemy for 2 turns.").parentElement,
		);
	});

	it("keeps mixed rider conditions separate from unconditional damage", () => {
		const effect = savingThrowEffectSchema.parse({
			type: "savingThrow",
			check: { attribute: "constitution", dc: { attribute: "wisdom" } },
			effects: [{ effect: stun }],
		});

		render(
			<AttackRiderTooltipList riders={[{ timing: "onHit", effects: [damage, effect] }]} />,
		);

		expect(screen.getByText("On hit").parentElement).not.toBe(
			screen.getByText("CON save").parentElement,
		);
		expect(screen.getByText("Deal 2d8 cold damage.")).toBeInTheDocument();
		expect(screen.getByText("Stun the enemy for 2 turns.")).toBeInTheDocument();
	});
});
