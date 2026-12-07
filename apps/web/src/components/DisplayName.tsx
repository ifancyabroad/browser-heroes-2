import { IconAt } from "@tabler/icons-react";

export function DisplayName({ name }: { name: string }) {
	return (
		<>
			<IconAt aria-hidden="true" className="inline h-4 w-4 align-text-bottom" />
			<span className="sr-only">@</span>
			{name}
		</>
	);
}
