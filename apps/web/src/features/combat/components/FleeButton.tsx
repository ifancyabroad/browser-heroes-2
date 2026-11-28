import { IconRun } from "@tabler/icons-react";
import { IconButton } from "../../../components/Button";

type FleeButtonProps = {
	isPending: boolean;
	onFlee: () => void;
};

export function FleeButton({ isPending, onFlee }: FleeButtonProps) {
	return (
		<IconButton
			type="button"
			className="absolute right-3 bottom-3 z-10 h-11 w-11 p-1 outline outline-2 outline-bg-base enabled:border-border-bright enabled:hover:border-primary"
			disabled={isPending}
			aria-label="Flee"
			title="Flee to town"
			onClick={onFlee}
		>
			<IconRun className="size-full" aria-hidden="true" />
		</IconButton>
	);
}
