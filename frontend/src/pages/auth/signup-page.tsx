import { IconMail, IconUser, IconUserCircle } from "@tabler/icons-react";
import { useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useAuthSignupForm } from "@/modules/auth/hooks/use-auth-signup-form";

export default function SignupPage() {
	const { redirect } = useSearch({ from: "/_auth/signup" });
	const { handleSignup, handleGoogleSignin } = useAuth();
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

	const form = useAuthSignupForm({
		onSubmit: async (values) => {
			setAuthError(null);
			const result = await handleSignup(values, redirect);
			if (!result.ok) {
				setAuthError(result.error);
			}
		},
	});

	return (
		<div className="flex items-center justify-center">
			<div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card px-8 py-5">
				<div>
					<h3>Create your account</h3>
					<span className="font-light text-neutral text-xs">
						Set up your workspace to track balances, budgets, and FX rates
					</span>
				</div>
				<form
					noValidate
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

					<form.AppField name="name">
						{(field) => (
							<field.TextField
								label="Full Name"
								name="name"
								icon={IconUser}
								autoComplete="name"
								enterKeyHint="next"
								required
								placeholder="Enter your full name"
							/>
						)}
					</form.AppField>

					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label="Email"
								name="email"
								type="email"
								icon={IconMail}
								autoComplete="username"
								spellCheck={false}
								enterKeyHint="next"
								required
								placeholder="Enter your email"
							/>
						)}
					</form.AppField>

					<form.AppField name="password">
						{(field) => (
							<field.PasswordInputField
								label="Password"
								name="new-password"
								autoComplete="new-password"
								enterKeyHint="done"
								required
								placeholder="At least 8 characters"
							/>
						)}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton
							label="Create Account"
							submittingLabel="Creating account..."
							className="w-full"
						/>
					</form.AppForm>

					<div className="my-3 flex items-center gap-4">
						<div className="h-px flex-1 bg-gray-300" />
						<span className="text-center font-medium text-neutral text-xs">
							or continue with
						</span>
						<div className="h-px flex-1 bg-gray-300" />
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
