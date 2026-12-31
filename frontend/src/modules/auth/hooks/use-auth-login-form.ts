import z from "zod";

import { useAppForm } from "@/lib/form";

export const loginFormSchema = z.object({
	email: z.string().trim().email("Please enter a valid email address"),
	password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const DEFAULT_LOGIN_FORM_VALUES: LoginFormValues = {
	email: "",
	password: "",
};

export interface ILoginFormProps {
	onSubmit: (values: LoginFormValues) => void | Promise<void>;
}

export const useAuthLoginForm = ({ onSubmit }: ILoginFormProps) => {
	return useAppForm({
		defaultValues: { ...DEFAULT_LOGIN_FORM_VALUES },
		validators: {
			onSubmit: loginFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = loginFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
