import { cn } from "cn";
import type React from "react";
import { useId } from "react";

import { Input } from "@/components/ui/input";
import { CURRENCY_CODES } from "@/configs/data";
import { useFieldContext } from "@/lib/form-context";
import type { TCurrencyCode } from "@/types/interface";
import { getCurrencySymbol } from "@/utils/exchange-rate";

import { FormField } from "./form-field";

export interface INumberCurrencyFieldProps {
	label: string;
	currencyCode: TCurrencyCode;
	onCurrencyChange?: (code: TCurrencyCode) => void;
	currencyOptionDisabled?: boolean;
	onValueChange?: (value: number | null) => void;
	placeholder?: string;
	step?: string | number;
	min?: string | number;
	max?: string | number;
	disabled?: boolean;
	className?: string;
	inputClassName?: string;
	helperText?: React.ReactNode;
}

export const NumberCurrencyField: React.FC<INumberCurrencyFieldProps> = ({
	label,
	currencyCode,
	onCurrencyChange,
	currencyOptionDisabled = false,
	onValueChange,
	placeholder,
	step = "any",
	min = "0",
	max,
	disabled,
	className,
	inputClassName,
	helperText,
}) => {
	const id = useId();
	const field = useFieldContext<number | null>();
	const error = field.state.meta.errors[0];
	const hasError = Boolean(error);
	const showCurrencySelector = Boolean(onCurrencyChange);

	return (
		<FormField label={label} htmlFor={id} error={error} className={className}>
			<div className="relative">
				<span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-semibold text-base text-neutral">
					{getCurrencySymbol(currencyCode)}
				</span>
				<Input
					id={id}
					type="number"
					step={step}
					min={min}
					max={max}
					placeholder={placeholder ?? (currencyCode === "KHR" ? "0" : "0.00")}
					disabled={disabled}
					value={field.state.value ?? ""}
					onChange={(e) => {
						const val = e.target.value;
						const nextValue = val === "" ? null : Number.parseFloat(val) || 0;
						field.handleChange(nextValue);
						onValueChange?.(nextValue);
					}}
					onBlur={field.handleBlur}
					aria-invalid={hasError}
					className={cn(
						"h-11 bg-background pl-9 font-semibold text-foreground text-lg tabular-nums focus:ring-1 focus:ring-primary",
						showCurrencySelector ? "pr-24" : "pr-14",
						hasError && "border-destructive focus:ring-destructive",
						inputClassName,
					)}
				/>

				{showCurrencySelector ? (
					<div className="absolute inset-y-0 right-1.5 flex items-center">
						<div className="inline-flex rounded-md border border-border bg-card p-0.5">
							{CURRENCY_CODES.map((code) => {
								const isActive = currencyCode === code;
								return (
									<button
										key={code}
										type="button"
										disabled={disabled || currencyOptionDisabled}
										onClick={() => onCurrencyChange?.(code)}
										className={cn(
											"rounded px-2 py-1 font-medium text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50",
											isActive
												? "bg-primary text-white shadow-xs"
												: "hover:text-foreground",
										)}
									>
										{code}
									</button>
								);
							})}
						</div>
					</div>
				) : (
					<span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-medium text-neutral text-xs">
						{currencyCode}
					</span>
				)}
			</div>

			{helperText}
		</FormField>
	);
};
