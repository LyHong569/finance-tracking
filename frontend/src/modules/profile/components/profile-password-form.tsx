import {
	IconCheck,
	IconCircle,
	IconEye,
	IconEyeOff,
	IconLock,
} from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useId, useState } from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Input } from "@/components/ui/input";

import {
	type PasswordFormOutput,
	usePasswordForm,
} from "../hooks/use-profile-form";

export interface IProfilePasswordFormProps {
	onSubmit: (values: PasswordFormOutput) => void | Promise<void>;
}

interface IPasswordInputProps {
	label: string;
	value: string;
	placeholder: string;
	autoComplete: string;
	error?: unknown;
	onChange: (value: string) => void;
	onBlur: () => void;
}

const PasswordInputField: React.FC<IPasswordInputProps> = ({
	label,
	value,
	placeholder,
	autoComplete,
	error,
	onChange,
	onBlur,
}) => {
	const id = useId();
	const [showPassword, setShowPassword] = useState(false);
	const hasError = Boolean(error);

	return (
		<FormField label={label} htmlFor={id} error={error}>
			<div className="relative">
				<div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					<IconLock className="size-4 text-neutral" />
				</div>
				<Input
					id={id}
					type={showPassword ? "text" : "password"}
					autoComplete={autoComplete}
					placeholder={placeholder}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					onBlur={onBlur}
					aria-invalid={hasError}
					className={cn(
						"bg-background pr-10 pl-9 text-sm",
						hasError && "border-destructive focus:ring-destructive",
					)}
				/>
				<button
					type="button"
					onClick={() => setShowPassword((prev) => !prev)}
					aria-label={showPassword ? "Hide password" : "Show password"}
					aria-pressed={showPassword}
					className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral transition-colors hover:text-foreground"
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

const PASSWORD_RULES = [
	{
		label: "At least 8 characters",
		test: (val: string) => val.length >= 8,
	},
	{
		label: "At least one uppercase letter",
		test: (val: string) => /[A-Z]/.test(val),
	},
	{
		label: "At least one lowercase letter",
		test: (val: string) => /[a-z]/.test(val),
	},
	{
		label: "At least one number",
		test: (val: string) => /\d/.test(val),
	},
];

export const ProfilePasswordForm: React.FC<IProfilePasswordFormProps> = ({
	onSubmit,
}) => {
	const form = usePasswordForm({ onSubmit });

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="overflow-hidden rounded-md border border-border bg-card"
		>
			<div className="flex items-center gap-3 p-5">
				<div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
					<IconLock className="size-5" />
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate font-medium text-foreground text-sm">
						Change Password
					</p>
					<span className="text-neutral text-xs">
						Keep your account secure with a strong, unique password
					</span>
				</div>
			</div>

			<hr className="border-border" />

			<div className="space-y-4 p-5">
				<form.Field name="currentPassword">
					{(field) => (
						<PasswordInputField
							label="Current Password"
							value={field.state.value}
							placeholder="Enter current password"
							autoComplete="current-password"
							error={field.state.meta.errors[0]}
							onChange={field.handleChange}
							onBlur={field.handleBlur}
						/>
					)}
				</form.Field>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.Field name="newPassword">
						{(field) => (
							<PasswordInputField
								label="New Password"
								value={field.state.value}
								placeholder="Enter new password"
								autoComplete="new-password"
								error={field.state.meta.errors[0]}
								onChange={field.handleChange}
								onBlur={field.handleBlur}
							/>
						)}
					</form.Field>

					<form.Field name="confirmPassword">
						{(field) => (
							<PasswordInputField
								label="Confirm New Password"
								value={field.state.value}
								placeholder="Re-enter new password"
								autoComplete="new-password"
								error={field.state.meta.errors[0]}
								onChange={field.handleChange}
								onBlur={field.handleBlur}
							/>
						)}
					</form.Field>
				</div>

				<form.Subscribe selector={(state) => state.values.newPassword}>
					{(newPassword) => (
						<div className="rounded-lg border border-border bg-muted/50 p-3.5">
							<p className="mb-2 font-medium text-neutral text-xs uppercase tracking-wider">
								Password Requirements
							</p>
							<ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
								{PASSWORD_RULES.map((rule) => {
									const passed = rule.test(newPassword);
									return (
										<li
											key={rule.label}
											className={cn(
												"flex items-center gap-1.5 text-xs transition-colors",
												passed ? "text-success" : "text-neutral",
											)}
										>
											{passed ? (
												<IconCheck className="size-3.5 shrink-0" />
											) : (
												<IconCircle className="size-3.5 shrink-0 opacity-50" />
											)}
											<span>{rule.label}</span>
										</li>
									);
								})}
							</ul>
						</div>
					)}
				</form.Subscribe>
			</div>

			<div className="flex items-center justify-end gap-2 border-border border-t bg-muted px-5 py-3">
				<form.AppForm>
					<form.SubmitButton
						label="Update Password"
						submittingLabel="Updating..."
					/>
				</form.AppForm>
			</div>
		</form>
	);
};
