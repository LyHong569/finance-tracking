import { cn } from "cn";
import type React from "react";

import { Button } from "@/components/ui/button";
import { useFormContext } from "@/lib/form-context";

export interface ISubmitButtonProps {
	label?: string;
	submittingLabel?: string;
	className?: string;
}

export const SubmitButton: React.FC<ISubmitButtonProps> = ({
	label = "Save",
	submittingLabel = "Saving...",
	className,
}) => {
	const form = useFormContext();

	return (
		<form.Subscribe selector={(state) => state.isSubmitting}>
			{(isSubmitting) => (
				<Button
					type="submit"
					size="sm"
					disabled={isSubmitting}
					className={cn(
						"h-9 bg-primary px-5 text-white text-xs shadow-primary/20 shadow-sm hover:bg-primary/90 disabled:opacity-60",
						className,
					)}
				>
					{isSubmitting ? submittingLabel : label}
				</Button>
			)}
		</form.Subscribe>
	);
};
