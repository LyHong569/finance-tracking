import { IconAdjustments } from "@tabler/icons-react";
import type React from "react";

import {
	CURRENCY_OPTIONS,
	DATE_FORMAT_OPTIONS,
	START_OF_WEEK_OPTIONS,
	THEME_OPTIONS,
} from "../constants";
import {
	type PreferenceFormOutput,
	usePreferenceForm,
} from "../hooks/use-profile-form";
import type { IUserPreferences } from "../interface";

export interface IProfilePreferenceFormProps {
	preferences: IUserPreferences;
	onSubmit: (values: PreferenceFormOutput) => void | Promise<void>;
}

export const ProfilePreferenceForm: React.FC<IProfilePreferenceFormProps> = ({
	preferences,
	onSubmit,
}) => {
	const form = usePreferenceForm({
		defaultValues: preferences,
		onSubmit,
	});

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
				<div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
					<IconAdjustments className="size-5" />
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate font-medium text-foreground text-sm">
						Preferences
					</p>
					<span className="text-neutral text-xs">
						Customize your default currency, date display, and appearance
					</span>
				</div>
			</div>

			<hr className="border-border" />

			<div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
				<form.AppField name="defaultCurrency">
					{(field) => (
						<field.ButtonGroupField
							label="Default Currency"
							options={CURRENCY_OPTIONS}
						/>
					)}
				</form.AppField>

				<form.AppField name="startOfWeek">
					{(field) => (
						<field.ButtonGroupField
							label="Start of Week"
							options={START_OF_WEEK_OPTIONS}
						/>
					)}
				</form.AppField>

				<form.AppField name="dateFormat">
					{(field) => (
						<field.SelectField
							label="Date Format"
							placeholder="Select date format"
							options={DATE_FORMAT_OPTIONS}
						/>
					)}
				</form.AppField>

				<form.AppField name="theme">
					{(field) => (
						<field.ButtonGroupField
							label="Appearance"
							options={THEME_OPTIONS}
						/>
					)}
				</form.AppField>
			</div>

			<div className="flex items-center justify-end gap-2 border-border border-t bg-muted px-5 py-3">
				<form.AppForm>
					<form.SubmitButton
						label="Save Preferences"
						submittingLabel="Saving..."
					/>
				</form.AppForm>
			</div>
		</form>
	);
};
