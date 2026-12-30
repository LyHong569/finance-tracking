import z from "zod";

import { useAppForm } from "@/lib/form";

export const loginFormSchema = z.object({
	email: z.string().trim().email("Please enter a valid email address"),
	password: z.string().min(1, "Password is required"),
});

export type LoginFormInput = z.input<typeof loginFormSchema>;
export type LoginFormOutput = z.output<typeof loginFormSchema>;

export const DEFAULT_LOGIN_FORM_VALUES: LoginFormInput = {
	email: "",
	password: "",
};

export interface ILoginFormProps {
	onSubmit: (values: LoginFormOutput) => void | Promise<void>;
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
