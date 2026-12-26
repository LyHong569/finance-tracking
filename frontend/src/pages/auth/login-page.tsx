import { IconLock, IconUser, IconUserCircle } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { useLoginForm } from "@/modules/auth/hooks/use-login-form";

export default function LoginPage() {
	const form = useLoginForm({ onSubmit: () => {} });

	return (
		<div className="flex items-center justify-center">
			<div className="w-full max-w-xl space-y-5 rounded-md border border-border bg-card p-5">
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
					<form.AppField name="email">
						{(field) => (
							<field.TextField
								label="Email"
								icon={IconUser}
								autoComplete="name"
								placeholder="e.g. John Doe"
							/>
						)}
					</form.AppField>

					<form.AppField name="password">
						{(field) => (
							<field.TextField
								label="Password"
								icon={IconLock}
								autoComplete="name"
								placeholder="e.g. John Doe"
							/>
						)}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton
							label="Save Profile"
							submittingLabel="Saving..."
							className="w-full"
						/>
					</form.AppForm>

					<div className="flex items-center gap-4">
						<div className="h-px flex-1 bg-gray-300"></div>
						<span className="text-center font-light text-neutral text-xs">
							Or continue with
						</span>
						<div className="h-px flex-1 bg-gray-300"></div>
					</div>

					<Button variant="outline">
						<IconUserCircle />
						Google
					</Button>
				</form>
			</div>
		</div>
	);
}
