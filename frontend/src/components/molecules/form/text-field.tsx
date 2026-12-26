import { cn } from "cn";
import type React from "react";
import { useId } from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Input } from "@/components/ui/input";
import { useFieldContext } from "@/lib/form-context";

export interface ITextFieldProps {
	label: string;
	placeholder?: string;
	type?: React.HTMLInputTypeAttribute;
	autoComplete?: string;
	icon?: React.ComponentType<{ className?: string }>;
	disabled?: boolean;
	className?: string;
	inputClassName?: string;
}

export const TextField: React.FC<ITextFieldProps> = ({
	label,
	placeholder,
	type = "text",
	autoComplete,
	icon: Icon,
	disabled,
	className,
	inputClassName,
}) => {
	const id = useId();
	const field = useFieldContext<string>();
	const error = field.state.meta.errors[0];
	const hasError = Boolean(error);

	return (
		<FormField label={label} htmlFor={id} error={error} className={className}>
			<div className="relative">
				{Icon && (
					<div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<Icon className="size-4 text-neutral" />
					</div>
				)}
				<Input
					id={id}
					type={type}
					autoComplete={autoComplete}
					placeholder={placeholder}
					disabled={disabled}
					value={field.state.value ?? ""}
					onChange={(e) => field.handleChange(e.target.value)}
					onBlur={field.handleBlur}
					aria-invalid={hasError}
					className={cn(
						"bg-background text-sm",
						Icon && "pl-9",
						hasError && "border-destructive focus:ring-destructive",
						inputClassName,
					)}
				/>
			</div>
		</FormField>
	);
};
