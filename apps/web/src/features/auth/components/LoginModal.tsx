import { useState } from "react";
import { Button } from "../../../components/Button";
import { InputField } from "../../../components/FormFields";
import { Link } from "../../../components/Link";
import { Modal } from "../../../components/Modal";
import { useLogin } from "../hooks/useLogin";
import { useAuthModalStore } from "../stores/authModalStore";

export function LoginModal() {
	const login = useLogin();
	const [error, setError] = useState<string | null>(null);
	const open = useAuthModalStore((state) => state.modal === "login");
	const close = useAuthModalStore((state) => state.close);
	const openRegister = useAuthModalStore((state) => state.openRegister);

	function handleClose() {
		login.reset();
		setError(null);
		close();
	}

	function handleCreateAccount() {
		handleClose();
		openRegister();
	}

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError(null);

		const form = new FormData(event.currentTarget);

		login.mutate(
			{
				email: String(form.get("email")),
				password: String(form.get("password")),
			},
			{
				onSuccess: handleClose,
				onError: () => setError("Email or password is incorrect."),
			},
		);
	}

	return (
		<Modal
			open={open}
			title="SIGN IN"
			onClose={handleClose}
			dismissible={!login.isPending}
			footer={
				<>
					<Button type="button" onClick={handleClose} disabled={login.isPending}>
						Cancel
					</Button>

					<Button
						type="submit"
						form="login-form"
						variant="primary"
						disabled={login.isPending}
					>
						{login.isPending ? "Signing in..." : "SIGN IN"}
					</Button>
				</>
			}
		>
			<form id="login-form" className="grid gap-4" onSubmit={handleSubmit}>
				<InputField
					id="login-email"
					label="Email"
					name="email"
					type="email"
					autoComplete="email"
					required
					disabled={login.isPending}
					autoFocus
				/>

				<InputField
					id="login-password"
					label="Password"
					name="password"
					type="password"
					autoComplete="current-password"
					required
					disabled={login.isPending}
				/>

				<Link variant="info" to="/forgot-password" onClick={handleClose}>
					Forgot password?
				</Link>

				{error && (
					<p role="alert" className="text-error">
						{error}
					</p>
				)}

				<p>
					Don’t have an account?{" "}
					<Link variant="bright" onClick={handleCreateAccount} disabled={login.isPending}>
						Create account
					</Link>
				</p>
			</form>
		</Modal>
	);
}
