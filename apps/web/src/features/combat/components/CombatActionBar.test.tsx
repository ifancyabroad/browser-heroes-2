import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialRunState, selectConsumableInventory, type CombatantState } from "@app/engine";
import type { ComponentProps } from "react";

vi.mock("../../../components/Tooltip", () => ({
	Tooltip: ({ children }: { children: React.ReactNode }) => children,
}));

import { CombatActionBar } from "./CombatActionBar";

type CombatActionBarProps = ComponentProps<typeof CombatActionBar>;

function createProps(overrides: Partial<CombatActionBarProps> = {}): CombatActionBarProps {
	const { state } = createInitialRunState({
		runId: "test",
		seed: "action-bar",
		heroName: "Hero",
		classId: "warrior",
	});
	const consumables = selectConsumableInventory(state.hero);
	consumables.healingPotion = { name: "Healing Potion", quantity: 2, maxCarry: 3 };
	return {
		player: {
			basicAttack: { name: "Longsword", icon: "items/weapons/swords/Sword_02.png" },
			skills: [],
			currentHp: 8,
			maxHp: 10,
		} as unknown as CombatantState,
		isPending: false,
		canBasicAttack: true,
		canSkipTurn: true,
		availableConsumableIds: new Set(["healingPotion"]),
		availableSkillIds: new Set(),
		consumables,
		canContinue: false,
		canReturnToTown: false,
		isEnemySlain: false,
		onBasicAttack: vi.fn(),
		onSkipTurn: vi.fn(),
		onUseConsumable: vi.fn(),
		onUseSkill: vi.fn(),
		onContinue: vi.fn(),
		onReturnToTown: vi.fn(),
		...overrides,
	};
}

describe("CombatActionBar", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("opens on mouse hover without moving focus and allows crossing to the potions", () => {
		vi.useFakeTimers();
		try {
			render(<CombatActionBar {...createProps()} />);
			const bag = screen.getByRole("button", { name: "Open potion bag" });
			const previousFocus = document.activeElement;
			fireEvent.pointerEnter(bag, { pointerType: "mouse" });
			const potions = screen.getByRole("dialog", { name: "Potions" });
			expect(document.activeElement).toBe(previousFocus);
			fireEvent.pointerLeave(bag, { pointerType: "mouse" });
			act(() => vi.advanceTimersByTime(100));
			fireEvent.pointerEnter(potions, { pointerType: "mouse" });
			act(() => vi.advanceTimersByTime(250));
			expect(potions).toBeInTheDocument();
			fireEvent.pointerLeave(potions, { pointerType: "mouse" });
			act(() => vi.advanceTimersByTime(250));
			expect(screen.queryByRole("dialog", { name: "Potions" })).not.toBeInTheDocument();
			expect(document.activeElement).toBe(previousFocus);
		} finally {
			vi.useRealTimers();
		}
	});

	it("retains click toggling after opening on hover", () => {
		render(<CombatActionBar {...createProps()} />);
		const bag = screen.getByRole("button", { name: "Open potion bag" });
		fireEvent.pointerEnter(bag, { pointerType: "mouse" });
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		fireEvent.click(bag);
		expect(screen.queryByRole("dialog", { name: "Potions" })).not.toBeInTheDocument();
		fireEvent.click(bag);
		expect(screen.getByRole("dialog", { name: "Potions" })).toHaveFocus();
		fireEvent.keyDown(document.activeElement!, { key: "Escape" });
		expect(screen.queryByRole("dialog", { name: "Potions" })).not.toBeInTheDocument();
	});

	it("requires a tap for touch input and keeps the bag open after the finger leaves", () => {
		render(<CombatActionBar {...createProps()} />);
		const bag = screen.getByRole("button", { name: "Open potion bag" });
		fireEvent.pointerEnter(bag, { pointerType: "touch" });
		expect(screen.queryByRole("dialog", { name: "Potions" })).not.toBeInTheDocument();
		fireEvent.click(bag);
		fireEvent.pointerLeave(bag, { pointerType: "touch" });
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Use Healing Potion" }));
		expect(screen.queryByRole("dialog", { name: "Potions" })).not.toBeInTheDocument();
	});

	it("invokes available combat actions", () => {
		const props = createProps();
		render(<CombatActionBar {...props} />);

		fireEvent.click(screen.getByRole("button", { name: "Basic attack: Longsword" }));
		fireEvent.click(screen.getByRole("button", { name: "Skip turn" }));
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		fireEvent.click(screen.getByRole("button", { name: "Use Healing Potion" }));

		expect(props.onBasicAttack).toHaveBeenCalledOnce();
		expect(props.onSkipTurn).toHaveBeenCalledOnce();
		expect(props.onUseConsumable).toHaveBeenCalledExactlyOnceWith("healingPotion");
		expect(
			screen.queryByRole("button", { name: "Continue to next battle" }),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Return to town" })).not.toBeInTheDocument();

		const buttons = screen.getAllByRole("button");
		expect(buttons.at(-2)).toHaveAccessibleName("Open potion bag");
		expect(buttons.at(-1)).toHaveAccessibleName("Skip turn");
	});

	it("uses the basic attack icon supplied by the engine", () => {
		render(<CombatActionBar {...createProps()} />);

		const button = screen.getByRole("button", { name: "Basic attack: Longsword" });
		expect(button.querySelector("img")).toHaveAttribute(
			"src",
			expect.stringContaining("items/weapons/swords/Sword_02.png"),
		);
	});

	it("does not invoke unavailable actions", () => {
		const props = createProps({
			canBasicAttack: false,
			canSkipTurn: false,
			availableConsumableIds: new Set(),
		});
		render(<CombatActionBar {...props} />);

		fireEvent.click(screen.getByRole("button", { name: "Basic attack: Longsword" }));
		fireEvent.click(screen.getByRole("button", { name: "Skip turn" }));
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		fireEvent.click(screen.getByRole("button", { name: "Use Healing Potion" }));

		expect(props.onBasicAttack).not.toHaveBeenCalled();
		expect(props.onSkipTurn).not.toHaveBeenCalled();
		expect(props.onUseConsumable).not.toHaveBeenCalled();
	});

	it("opens potions without using one and closes after selection", () => {
		const props = createProps({
			availableConsumableIds: new Set([
				"explosivePotion",
				"speedPotion",
				"invisibilityPotion",
			]),
		});
		props.consumables.explosivePotion.quantity = 1;
		props.consumables.speedPotion.quantity = 1;
		props.consumables.invisibilityPotion.quantity = 1;
		render(<CombatActionBar {...props} />);
		expect(
			screen.queryByRole("button", { name: "Use Explosive Potion" }),
		).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		expect(props.onUseConsumable).not.toHaveBeenCalled();
		const healing = screen.getByRole("button", { name: "Use Healing Potion" });
		expect(healing).toHaveAttribute("aria-disabled", "true");
		fireEvent.click(healing);
		expect(props.onUseConsumable).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Use Explosive Potion" }));
		expect(props.onUseConsumable).toHaveBeenCalledExactlyOnceWith("explosivePotion");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("keeps all four potions inside the bag", () => {
		const props = createProps();
		render(<CombatActionBar {...props} />);
		expect(
			screen.queryByRole("button", { name: "Use Healing Potion" }),
		).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		for (const name of [
			"Use Healing Potion",
			"Use Explosive Potion",
			"Use Potion of Speed",
			"Use Potion of Invisibility",
		]) {
			expect(
				within(screen.getByRole("dialog", { name: "Potions" })).getByRole("button", {
					name,
				}),
			).toBeInTheDocument();
		}
	});

	it("blocks unavailable potions while allowing available potions", () => {
		const props = createProps({ availableConsumableIds: new Set(["speedPotion"]) });
		props.consumables.speedPotion.quantity = 1;
		render(<CombatActionBar {...props} />);
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		fireEvent.click(screen.getByRole("button", { name: "Use Explosive Potion" }));
		expect(props.onUseConsumable).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Use Potion of Speed" }));
		expect(props.onUseConsumable).toHaveBeenCalledExactlyOnceWith("speedPotion");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("keeps the bag open during a request while blocking potion use", () => {
		const props = createProps();
		const view = render(<CombatActionBar {...props} />);
		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		view.rerender(<CombatActionBar {...props} isPending />);
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		const healing = screen.getByRole("button", { name: "Use Healing Potion" });
		expect(healing).toHaveTextContent("2/3");
		expect(healing).toHaveAttribute("aria-disabled", "true");
		fireEvent.click(healing);
		view.rerender(<CombatActionBar {...props} />);
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();
		expect(props.onUseConsumable).not.toHaveBeenCalled();
	});

	it("allows opening the bag while a request is pending but blocks gameplay actions", () => {
		const props = createProps({
			isPending: true,
			canContinue: true,
			canReturnToTown: true,
		});
		render(<CombatActionBar {...props} />);
		const bag = screen.getByRole("button", { name: "Open potion bag" });
		expect(bag).toBeEnabled();
		fireEvent.click(bag);
		expect(screen.getByRole("dialog", { name: "Potions" })).toBeInTheDocument();

		for (const button of screen.getAllByRole("button").filter((button) => button !== bag)) {
			expect(
				button.hasAttribute("disabled") || button.getAttribute("aria-disabled") === "true",
			).toBe(true);
			fireEvent.click(button);
		}
		expect(props.onBasicAttack).not.toHaveBeenCalled();
		expect(props.onContinue).not.toHaveBeenCalled();
		expect(props.onReturnToTown).not.toHaveBeenCalled();
		expect(props.onUseConsumable).not.toHaveBeenCalled();
	});

	it("allows inspecting potion inventory after combat without using potions", () => {
		const props = createProps({ isEnemySlain: true, availableConsumableIds: new Set() });
		render(<CombatActionBar {...props} />);
		const bag = screen.getByRole("button", { name: "Open potion bag" });
		expect(bag).toBeEnabled();
		fireEvent.click(bag);
		const dialog = screen.getByRole("dialog", { name: "Potions" });
		expect(
			within(dialog).getByRole("button", { name: "Use Healing Potion" }),
		).toHaveTextContent("2/3");
		for (const button of within(dialog).getAllByRole("button")) {
			expect(button).toHaveAttribute("aria-disabled", "true");
			fireEvent.click(button);
		}
		expect(props.onUseConsumable).not.toHaveBeenCalled();
	});

	it("enables post-combat run actions independently", () => {
		const props = createProps({ canContinue: true, canReturnToTown: true, isEnemySlain: true });
		render(<CombatActionBar {...props} />);

		fireEvent.click(screen.getByRole("button", { name: "Continue to next battle" }));
		fireEvent.click(screen.getByRole("button", { name: "Return to town" }));

		expect(props.onContinue).toHaveBeenCalledOnce();
		expect(props.onReturnToTown).toHaveBeenCalledOnce();
		expect(
			screen.queryByRole("button", { name: "Basic attack: Longsword" }),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Skip turn" })).not.toBeInTheDocument();

		const buttons = screen.getAllByRole("button");
		expect(buttons[0]).toHaveAccessibleName("Continue to next battle");
		expect(buttons[1]).toHaveAccessibleName("Return to town");
	});

	it("renders potion inventory accessibly", () => {
		const props = createProps();
		props.consumables.healingPotion = { name: "Healing Potion", quantity: 1, maxCarry: 4 };
		render(<CombatActionBar {...props} />);

		fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
		expect(screen.getByRole("button", { name: "Use Healing Potion" })).toHaveTextContent("1/4");
	});

	it.each([
		{ healingPotions: 0, expectedClass: "text-error" },
		{ healingPotions: 1, expectedClass: "text-text-bright" },
		{ healingPotions: 3, expectedClass: "text-primary" },
	])(
		"styles the $healingPotions/3 potion counter with $expectedClass",
		({ healingPotions, expectedClass }) => {
			const props = createProps();
			props.consumables.healingPotion.quantity = healingPotions;
			render(<CombatActionBar {...props} />);

			fireEvent.click(screen.getByRole("button", { name: "Open potion bag" }));
			expect(
				within(screen.getByRole("button", { name: "Use Healing Potion" })).getByText(
					`${healingPotions}/3`,
				),
			).toHaveClass(expectedClass);
		},
	);

	it.each([
		{ chargesRemaining: 0, expectedClass: "text-error" },
		{ chargesRemaining: 1, expectedClass: "text-text-bright" },
		{ chargesRemaining: 6, expectedClass: "text-primary" },
	])(
		"styles the skill counter with $expectedClass when $chargesRemaining uses remain",
		({ chargesRemaining, expectedClass }) => {
			const player = {
				...createProps().player,
				skills: [{ skillId: "heavy_strike", chargesRemaining }],
			} as CombatantState;

			render(<CombatActionBar {...createProps({ player })} />);

			expect(screen.getByText(`${chargesRemaining}/6`)).toHaveClass(expectedClass);
		},
	);

	it("forwards available skill ids", () => {
		const onUseSkill = vi.fn();
		const player = {
			...createProps().player,
			skills: [{ skillId: "heavy_strike", chargesRemaining: 1 }],
		} as CombatantState;
		render(
			<CombatActionBar
				{...createProps({
					player,
					availableSkillIds: new Set(["heavy_strike"]),
					onUseSkill,
				})}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Use Heavy Strike" }));

		expect(onUseSkill).toHaveBeenCalledWith("heavy_strike");
	});
});
