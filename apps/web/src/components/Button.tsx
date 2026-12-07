import { type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";
import clsx from "clsx";

const frameClassName =
	"inline-flex min-h-9 items-center justify-center border-2 border-border bg-bg-panel";

const focusClassName =
	"focus-visible:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const interactionClassName =
	"enabled:cursor-pointer enabled:hover:border-border-bright disabled:cursor-not-allowed disabled:border-border-secondary disabled:text-text-muted";

type ButtonVariant = "default" | "bright" | "primary" | "secondary" | "info" | "success" | "danger";

const variantClasses: Record<ButtonVariant, string> = {
	default: "text-text-bright",
	bright: "text-text-bright",
	primary: "text-primary",
	secondary: "text-secondary",
	info: "text-info",
	success: "text-success",
	danger: "text-error",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: ButtonVariant;
};

export function Button({ className, variant = "default", ...props }: ButtonProps) {
	return (
		<button
			className={clsx(
				frameClassName,
				variantClasses[variant],
				"px-3 py-1",
				interactionClassName,
				focusClassName,
				className,
			)}
			{...props}
		/>
	);
}

type IconButtonProps = Omit<ButtonProps, "aria-label"> & {
	"aria-label": string;
};

export function IconButton({ className, variant = "default", ...props }: IconButtonProps) {
	return (
		<button
			className={clsx(
				frameClassName,
				variantClasses[variant],
				"h-9 w-9",
				interactionClassName,
				focusClassName,
				className,
			)}
			{...props}
		/>
	);
}

type ButtonLinkProps = RouterLinkProps &
	AnchorHTMLAttributes<HTMLAnchorElement> & {
		variant?: ButtonVariant;
	};

export function ButtonLink({ className, variant = "default", ...props }: ButtonLinkProps) {
	return (
		<RouterLink
			className={clsx(
				frameClassName,
				"px-3 py-1",
				"cursor-pointer",
				variantClasses[variant],
				"hover:border-border-bright",
				focusClassName,
				className,
			)}
			{...props}
		/>
	);
}

type IconButtonLinkProps = Omit<ButtonLinkProps, "aria-label"> & {
	"aria-label": string;
};

export function IconButtonLink({ className, variant = "default", ...props }: IconButtonLinkProps) {
	return (
		<RouterLink
			className={clsx(
				frameClassName,
				variantClasses[variant],
				"size-9 cursor-pointer hover:border-border-bright",
				focusClassName,
				className,
			)}
			{...props}
		/>
	);
}
