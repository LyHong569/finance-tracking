import { IconUser, IconUserCircle } from "@tabler/icons-react";
import { useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useAuthLoginForm } from "@/modules/auth/hooks/use-auth-login-form";

export default function LoginPage() {
	const { redirect } = useSearch({ from: "/_auth/login" });
	const { handleSignin, handleGoogleSignin } = useAuth();
	const [authError, setAuthError] = useState<string | null>(null);
	const [isGooglePending, setIsGooglePending] = useState(false);

	const onGoogleSignin = async () => {
		setAuthError(null);
		setIsGooglePending(true);
		const result = await handleGoogleSignin(redirect);
		if (!result.ok) {
			setAuthError(result.error);
			setIsGooglePending(false);
		}
	};

	const form = useAuthLoginForm({
		onSubmit: async (values) => {
			setAuthError(null);
			const result = await handleSignin(
				values.email,
				values.password,
				redirect,
			);
			if (!result.ok) {
				setAuthError(result.error);
			}
		},
	});

	return (
		<div className="flex items-center justify-center">
			<div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card px-8 py-5">
				<div>
					<h3>Welcome Back</h3>
					<span className="font-light text-neutral text-xs">
						Sign into your workspace to track balance, budgets and FX rates
					</span>
				</div>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
					className="flex flex-col gap-3"
				>
					{authError && (
						<div
							role="alert"
							className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive text-xs"
						>
							{authError}
						</div>
					)}

					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label="Email"
								icon={IconUser}
								autoComplete="email"
								placeholder="Enter your email"
							/>
						)}
					</form.AppField>

					<form.AppField name="password">
						{(field) => (
							<field.PasswordInputField
								label="Password"
								autoComplete="current-password"
								placeholder="Enter your password"
							/>
						)}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton
							label="Sign In"
							submittingLabel="Signing in..."
							className="w-full"
						/>
					</form.AppForm>

					<div className="my-3 flex items-center gap-4">
						<div className="h-px flex-1 bg-gray-300"></div>
						<span className="text-center font-medium text-neutral text-xs">
							or continue with
						</span>
						<div className="h-px flex-1 bg-gray-300"></div>
					</div>

					<Button
						type="button"
						variant="outline"
						disabled={isGooglePending}
						onClick={onGoogleSignin}
					>
						<IconUserCircle />
						{isGooglePending ? "Redirecting to Google..." : "Google"}
					</Button>
				</form>
			</div>
		</div>
	);
}
