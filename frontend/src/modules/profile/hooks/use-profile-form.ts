import dayjs from "dayjs";
import z from "zod";

import { CURRENCY_CODES } from "@/configs/data";
import { useAppForm } from "@/lib/form";

import {
	DATE_FORMATS,
	START_OF_WEEK_VALUES,
	THEME_PREFERENCES,
} from "../constants";

export const profileFormSchema = z.object({
	fullName: z
		.string()
		.trim()
		.min(1, "Full name is required")
		.max(100, "Full name must be 100 characters or less"),
	email: z.string().trim().email("Please enter a valid email address"),
	dateOfBirth: z.string().refine(
		(val) => {
			if (!val) return true;
			const parsed = dayjs(val);
			return parsed.isValid() && !parsed.isAfter(dayjs(), "day");
		},
		{ message: "Date of birth cannot be in the future" },
	),
});

export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormOutput = z.output<typeof profileFormSchema>;

export const DEFAULT_PROFILE_FORM_VALUES: ProfileFormInput = {
	fullName: "",
	email: "",
	dateOfBirth: "",
};

export interface IUseProfileFormProps {
	defaultValues?: Partial<ProfileFormInput>;
	onSubmit: (values: ProfileFormOutput) => void | Promise<void>;
}

export const useProfileForm = ({
	defaultValues,
	onSubmit,
}: IUseProfileFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_PROFILE_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: profileFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = profileFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};

export const passwordFormSchema = z
	.object({
		currentPassword: z.string().min(1, "Current password is required"),
		newPassword: z
			.string()
			.min(8, "Password must be at least 8 characters")
			.regex(/[A-Z]/, "Password must include at least one uppercase letter")
			.regex(/[a-z]/, "Password must include at least one lowercase letter")
			.regex(/\d/, "Password must include at least one number"),
		confirmPassword: z.string().min(1, "Please confirm your new password"),
	})
	.superRefine((v, ctx) => {
		if (
			v.newPassword &&
			v.currentPassword &&
			v.newPassword === v.currentPassword
		) {
			ctx.addIssue({
				code: "custom",
				path: ["newPassword"],
				message: "New password must be different from current password",
			});
		}
		if (v.newPassword !== v.confirmPassword) {
			ctx.addIssue({
				code: "custom",
				path: ["confirmPassword"],
				message: "Passwords do not match",
			});
		}
	});

export type PasswordFormInput = z.input<typeof passwordFormSchema>;
export type PasswordFormOutput = z.output<typeof passwordFormSchema>;

export const DEFAULT_PASSWORD_FORM_VALUES: PasswordFormInput = {
	currentPassword: "",
	newPassword: "",
	confirmPassword: "",
};

export interface IUsePasswordFormProps {
	onSubmit: (values: PasswordFormOutput) => void | Promise<void>;
}

export const usePasswordForm = ({ onSubmit }: IUsePasswordFormProps) => {
	return useAppForm({
		defaultValues: DEFAULT_PASSWORD_FORM_VALUES,
		validators: {
			onSubmit: passwordFormSchema,
		},
		onSubmit: async ({ value, formApi }) => {
			const parsed = passwordFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
				formApi.reset();
			}
		},
	});
};

export const preferenceFormSchema = z.object({
	defaultCurrency: z.enum(CURRENCY_CODES),
	dateFormat: z.enum(DATE_FORMATS),
	startOfWeek: z.enum(START_OF_WEEK_VALUES),
	theme: z.enum(THEME_PREFERENCES),
});

export type PreferenceFormInput = z.input<typeof preferenceFormSchema>;
export type PreferenceFormOutput = z.output<typeof preferenceFormSchema>;

export const DEFAULT_PREFERENCE_FORM_VALUES: PreferenceFormInput = {
	defaultCurrency: "USD",
	dateFormat: "MMM DD, YYYY",
	startOfWeek: "monday",
	theme: "system",
};

export interface IUsePreferenceFormProps {
	defaultValues?: Partial<PreferenceFormInput>;
	onSubmit: (values: PreferenceFormOutput) => void | Promise<void>;
}

export const usePreferenceForm = ({
	defaultValues,
	onSubmit,
}: IUsePreferenceFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_PREFERENCE_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: preferenceFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = preferenceFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
