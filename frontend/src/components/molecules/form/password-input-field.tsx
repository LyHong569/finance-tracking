import { IconEye, IconEyeOff, IconLock } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useId, useState } from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Input } from "@/components/ui/input";
import { useFieldContext } from "@/lib/form-context";

export interface IPasswordInputFieldProps {
	label: string;
	name?: string;
	placeholder?: string;
	autoComplete?: string;
	enterKeyHint?: React.HTMLAttributes<HTMLInputElement>["enterKeyHint"];
	required?: boolean;
	icon?: React.ComponentType<{ className?: string }> | null;
	disabled?: boolean;
	className?: string;
	inputClassName?: string;
}

export const PasswordInputField: React.FC<IPasswordInputFieldProps> = ({
	label,
	name,
	placeholder,
	autoComplete = "current-password",
	enterKeyHint,
	required,
	icon: Icon = IconLock,
	disabled,
	className,
	inputClassName,
}) => {
	const id = useId();
	const field = useFieldContext<string>();
	const [showPassword, setShowPassword] = useState(false);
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
					name={name}
					type={showPassword ? "text" : "password"}
					autoComplete={autoComplete}
					enterKeyHint={enterKeyHint}
					required={required}
					placeholder={placeholder}
					disabled={disabled}
					value={field.state.value ?? ""}
					onChange={(e) => field.handleChange(e.target.value)}
					onBlur={field.handleBlur}
					aria-invalid={hasError}
					className={cn(
						"bg-background pr-10 text-sm",
						Icon && "pl-9",
						hasError && "border-destructive focus:ring-destructive",
						inputClassName,
					)}
				/>
				<button
					type="button"
					disabled={disabled}
					onClick={() => setShowPassword((prev) => !prev)}
					aria-label={showPassword ? "Hide password" : "Show password"}
					aria-pressed={showPassword}
					className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
				>
					{showPassword ? (
						<IconEyeOff className="size-4" />
					) : (
						<IconEye className="size-4" />
					)}
				</button>
			</div>
		</FormField>
	);
};
