import type React from "react";

import { DatePicker } from "@/components/molecules/date-picker";
import { FormField } from "@/components/molecules/form/form-field";
import { useFieldContext } from "@/lib/form-context";

export interface IDateFieldProps {
	label: string;
	placeholder?: string;
	disabled?: boolean;
	className?: string;
	captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years";
	disableFuture?: boolean;
}

export const DateField: React.FC<IDateFieldProps> = ({
	label,
	placeholder = "Pick a date",
	disabled,
	className,
	captionLayout,
	disableFuture,
}) => {
	const field = useFieldContext<string>();
	const error = field.state.meta.errors[0];
	const hasError = Boolean(error);

	return (
		<FormField label={label} error={error} className={className}>
			<DatePicker
				value={field.state.value}
				onValueChange={(val) => field.handleChange(val)}
				placeholder={placeholder}
				hasError={hasError}
				disabled={disabled}
				captionLayout={captionLayout}
				disableFuture={disableFuture}
			/>
		</FormField>
	);
};
