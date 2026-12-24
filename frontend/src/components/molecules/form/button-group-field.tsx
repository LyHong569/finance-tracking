import { cn } from "cn";
import type React from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { useFieldContext } from "@/lib/form-context";

export interface IButtonGroupOption {
	value: string;
	label: string;
}

export interface IButtonGroupFieldProps {
	label: string;
	options: readonly IButtonGroupOption[];
	disabled?: boolean;
	className?: string;
}

export const ButtonGroupField: React.FC<IButtonGroupFieldProps> = ({
	label,
	options,
	disabled,
	className,
}) => {
	const field = useFieldContext<string>();
	const error = field.state.meta.errors[0];

	return (
		<FormField label={label} error={error} className={className}>
			<ButtonGroup className="w-full">
				{options.map((opt) => {
					const isSelected = field.state.value === opt.value;
					return (
						<Button
							key={opt.value}
							type="button"
							disabled={disabled}
							variant={isSelected ? "default" : "outline"}
							onClick={() => field.handleChange(opt.value)}
							className={cn(
								"h-9 flex-1 font-medium text-xs transition-colors",
								isSelected
									? "bg-secondary text-white hover:bg-secondary/90"
									: "bg-background text-neutral hover:text-foreground",
							)}
						>
							{opt.label}
						</Button>
					);
				})}
			</ButtonGroup>
		</FormField>
	);
};
