import { cn } from "cn";
import type React from "react";

import { FieldErrorMessage } from "@/components/atoms/field-error-message";

export interface IFormFieldProps {
	label: string;
	htmlFor?: string;
	error?: unknown;
	className?: string;
	children: React.ReactNode;
}

export const FormField: React.FC<IFormFieldProps> = ({
	label,
	htmlFor,
	error,
	className,
	children,
}) => {
	const labelClassName =
		"block font-medium text-neutral text-xs tracking-wider mb-1.5";

	return (
		<div className={cn("space-y-1", className)}>
			{htmlFor ? (
				<label htmlFor={htmlFor} className={labelClassName}>
					{label}
				</label>
			) : (
				<span className={labelClassName}>{label}</span>
			)}
			{children}
			{Boolean(error) && <FieldErrorMessage error={error} />}
		</div>
	);
};
