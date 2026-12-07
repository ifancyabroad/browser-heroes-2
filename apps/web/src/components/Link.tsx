import type { ButtonHTMLAttributes } from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";
import clsx from "clsx";

type LinkVariant = "default" | "bright" | "primary" | "secondary" | "info" | "success" | "danger";

const variantClasses: Record<LinkVariant, string> = {
	default: "text-text-bright",
	bright: "text-text-bright",
	primary: "text-primary",
	secondary: "text-secondary",
	info: "text-info",
	success: "text-success",
	danger: "text-error",
};

type LinkProps = (RouterLinkProps | ButtonHTMLAttributes<HTMLButtonElement>) & {
	variant?: LinkVariant;
};

export function Link({ className, variant = "bright", ...props }: LinkProps) {
	const linkClassName = clsx(
		"w-fit cursor-pointer underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-text-muted disabled:hover:no-underline",
		variantClasses[variant],
		className,
	);

	if ("to" in props) {
		return <RouterLink className={linkClassName} {...props} />;
	}

	return <button type="button" className={linkClassName} {...props} />;
}
