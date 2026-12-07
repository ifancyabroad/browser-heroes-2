import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useAuthModalStore } from "../stores/authModalStore";
import { RegisterModal } from "./RegisterModal";

const mutate = vi.hoisted(() => vi.fn());

vi.mock("../hooks/useRegisterAccount", () => ({
	useRegisterAccount: () => ({ mutate, reset: vi.fn(), isPending: false }),
}));

it("uses browser validation to block invalid usernames before registration", () => {
	useAuthModalStore.getState().openRegister();
	render(<RegisterModal />);

	const name = screen.getByLabelText("Display name");
	const submit = screen.getByRole("button", { name: "CREATE ACCOUNT" });
	expect(submit).toBeEnabled();
	expect(name).toBeInvalid();

	fireEvent.change(name, { target: { value: "123" } });
	expect(name).toBeInvalid();
	fireEvent.change(screen.getByLabelText("Email"), { target: { value: "player@example.com" } });
	fireEvent.change(screen.getByLabelText("Password"), { target: { value: "long-password" } });
	fireEvent.click(submit);

	expect(mutate).not.toHaveBeenCalled();

	fireEvent.change(name, { target: { value: "Player_1" } });
	expect(name).toBeValid();
	expect(submit).toBeEnabled();
	fireEvent.click(submit);
	expect(mutate).toHaveBeenCalledWith(
		{ displayName: "Player_1", email: "player@example.com", password: "long-password" },
		expect.any(Object),
	);

	fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
});
