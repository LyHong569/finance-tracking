import { IconCheck, IconCircle, IconLock } from "@tabler/icons-react";
import { cn } from "cn";

import { PASSWORD_RULES } from "../constants";
import {
	type PasswordFormValues,
	usePasswordForm,
} from "../hooks/use-profile-form";

export interface IProfilePasswordFormProps {
	onSubmit: (values: PasswordFormValues) => boolean | Promise<boolean>;
}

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
				<form.AppField name="currentPassword">
					{(field) => (
						<field.PasswordInputField
							label="Current Password"
							placeholder="Enter current password"
							autoComplete="current-password"
						/>
					)}
				</form.AppField>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="newPassword">
						{(field) => (
							<field.PasswordInputField
								label="New Password"
								placeholder="Enter new password"
								autoComplete="new-password"
							/>
						)}
					</form.AppField>

					<form.AppField name="confirmPassword">
						{(field) => (
							<field.PasswordInputField
								label="Confirm New Password"
								placeholder="Re-enter new password"
								autoComplete="new-password"
							/>
						)}
					</form.AppField>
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
