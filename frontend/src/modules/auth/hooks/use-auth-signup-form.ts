import z from "zod";

import { useAppForm } from "@/lib/form";

export const signupFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Full name is required")
		.max(100, "Full name must be 100 characters or less"),
	email: z.string().trim().email("Please enter a valid email address"),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.max(128, "Password must be 128 characters or less"),
});

export type SignupFormValues = z.infer<typeof signupFormSchema>;

export const DEFAULT_SIGNUP_FORM_VALUES: SignupFormValues = {
	name: "",
	email: "",
	password: "",
};

export interface ISignupFormProps {
	onSubmit: (values: SignupFormValues) => void | Promise<void>;
}

export const useAuthSignupForm = ({ onSubmit }: ISignupFormProps) => {
	return useAppForm({
		defaultValues: { ...DEFAULT_SIGNUP_FORM_VALUES },
		validators: {
			onSubmit: signupFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = signupFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
