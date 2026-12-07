import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthModalStore } from "../stores/authModalStore";
import { LoginModal } from "./LoginModal";
import { RegisterModal } from "./RegisterModal";

const mutations = vi.hoisted(() => ({
	login: { mutate: vi.fn(), reset: vi.fn(), isPending: false },
	register: { mutate: vi.fn(), reset: vi.fn(), isPending: false },
}));

vi.mock("../hooks/useLogin", () => ({ useLogin: () => mutations.login }));
vi.mock("../hooks/useRegisterAccount", () => ({ useRegisterAccount: () => mutations.register }));

function renderModals() {
	return render(
		<MemoryRouter>
			<LoginModal />
			<RegisterModal />
		</MemoryRouter>,
	);
}

describe("auth modal navigation", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		mutations.login.isPending = false;
		mutations.register.isPending = false;
	});

	it("switches both ways and clears form values and errors", () => {
		mutations.login.mutate.mockImplementation((_body, options) => options.onError());
		mutations.register.mutate.mockImplementation((_body, options) => options.onError());
		useAuthModalStore.getState().openLogin();
		renderModals();

		fireEvent.change(screen.getByLabelText("Email"), {
			target: { value: "player@example.com" },
		});
		fireEvent.change(screen.getByLabelText("Password"), { target: { value: "long-password" } });
		fireEvent.click(screen.getByRole("button", { name: "SIGN IN" }));
		expect(screen.getByRole("alert")).toHaveTextContent("Email or password is incorrect.");

		fireEvent.click(screen.getByRole("button", { name: "Create account" }));
		expect(screen.getByRole("dialog")).toHaveAccessibleName("CREATE ACCOUNT");
		expect(mutations.login.reset).toHaveBeenCalledOnce();
		expect(screen.getByLabelText("Email")).toHaveValue("");
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		expect(
			screen.getByText("Your existing heroes will stay with this account."),
		).toBeInTheDocument();

		fireEvent.change(screen.getByLabelText("Display name"), { target: { value: "Player" } });
		fireEvent.change(screen.getByLabelText("Email"), {
			target: { value: "player@example.com" },
		});
		fireEvent.change(screen.getByLabelText("Password"), { target: { value: "long-password" } });
		fireEvent.click(screen.getByRole("button", { name: "CREATE ACCOUNT" }));
		expect(screen.getByRole("alert")).toHaveTextContent("Unable to create the account.");

		fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
		expect(screen.getByRole("dialog")).toHaveAccessibleName("SIGN IN");
		expect(mutations.register.reset).toHaveBeenCalledOnce();
		expect(screen.getByLabelText("Email")).toHaveValue("");
		expect(screen.getByLabelText("Password")).toHaveValue("");
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Create account" }));
		expect(screen.getByLabelText("Display name")).toHaveValue("");
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
	});

	it("keeps password recovery as a navigation link and closes the modal", () => {
		useAuthModalStore.getState().openLogin();
		renderModals();

		const recoveryLink = screen.getByRole("link", { name: "Forgot password?" });
		expect(recoveryLink).toHaveAttribute("href", "/forgot-password");
		fireEvent.click(recoveryLink);
		expect(useAuthModalStore.getState().modal).toBeNull();
		expect(mutations.login.reset).toHaveBeenCalledOnce();
	});

	it.each(["login", "register"] as const)("disables switching during %s submission", (modal) => {
		mutations[modal].isPending = true;
		useAuthModalStore.setState({ modal });
		renderModals();

		const name = modal === "login" ? "Create account" : "Sign in";
		const switchButton = screen.getByRole("button", { name });
		expect(switchButton).toBeDisabled();
		fireEvent.click(switchButton);
		expect(useAuthModalStore.getState().modal).toBe(modal);
	});
});
