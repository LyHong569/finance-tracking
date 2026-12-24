import { cn } from "cn";
import type React from "react";

import { FormField } from "@/components/molecules/form/form-field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useFieldContext } from "@/lib/form-context";

export interface ISelectOption {
	value: string;
	label: string;
}

export interface ISelectFieldProps {
	label: string;
	options: readonly ISelectOption[];
	placeholder?: string;
	disabled?: boolean;
	className?: string;
	triggerClassName?: string;
}

export const SelectField: React.FC<ISelectFieldProps> = ({
	label,
	options,
	placeholder = "Select an option",
	disabled,
	className,
	triggerClassName,
}) => {
	const field = useFieldContext<string | null>();
	const error = field.state.meta.errors[0];
	const hasError = Boolean(error);

	const selectedOption = options.find((opt) => opt.value === field.state.value);

	return (
		<FormField label={label} error={error} className={className}>
			<Select
				value={field.state.value ?? ""}
				onValueChange={(val) => field.handleChange(val || null)}
				disabled={disabled}
			>
				<SelectTrigger
					onBlur={field.handleBlur}
					aria-invalid={hasError}
					className={cn(
						"w-full bg-background",
						hasError && "border-destructive",
						triggerClassName,
					)}
				>
					<SelectValue placeholder={placeholder}>
						{selectedOption?.label}
					</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{options.map((opt) => (
						<SelectItem key={opt.value} value={opt.value}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</FormField>
	);
};
