import { cn } from "cn";
import type React from "react";
import { useId } from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Input } from "@/components/ui/input";
import { useFieldContext } from "@/lib/form-context";

export interface INumberFieldProps {
	label: string;
	placeholder?: string;
	step?: string | number;
	min?: string | number;
	max?: string | number;
	icon?: React.ComponentType<{ className?: string }>;
	disabled?: boolean;
	className?: string;
	inputClassName?: string;
}

export const NumberField: React.FC<INumberFieldProps> = ({
	label,
	placeholder = "0.00",
	step = "0.01",
	min = "0",
	max,
	icon: Icon,
	disabled,
	className,
	inputClassName,
}) => {
	const id = useId();
	const field = useFieldContext<number | null>();
	const error = field.state.meta.errors[0];
	const hasError = Boolean(error);

	return (
		<FormField label={label} htmlFor={id} error={error} className={className}>
			<div className="relative">
				{Icon && (
					<div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<Icon className="size-5 text-neutral" />
					</div>
				)}
				<Input
					id={id}
					type="number"
					step={step}
					min={min}
					max={max}
					placeholder={placeholder}
					disabled={disabled}
					value={field.state.value ?? ""}
					onChange={(e) => {
						const val = e.target.value;
						field.handleChange(val === "" ? null : Number.parseFloat(val) || 0);
					}}
					onBlur={field.handleBlur}
					aria-invalid={hasError}
					className={cn(
						"bg-background tabular-nums",
						Icon && "pl-9",
						hasError && "border-destructive focus:ring-destructive",
						inputClassName,
					)}
				/>
			</div>
		</FormField>
	);
};
