import { createFormHook } from "@tanstack/react-form";

import { ButtonGroupField } from "@/components/molecules/form/button-group-field";
import { DateField } from "@/components/molecules/form/date-field";
import { NumberCurrencyField } from "@/components/molecules/form/number-currency-field";
import { NumberField } from "@/components/molecules/form/number-field";
import { PasswordInputField } from "@/components/molecules/form/password-input-field";
import { SelectField } from "@/components/molecules/form/select-field";
import { SubmitButton } from "@/components/molecules/form/submit-button";
import { TextField } from "@/components/molecules/form/text-field";
import { fieldContext, formContext } from "@/lib/form-context";

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		TextField,
		NumberField,
		NumberCurrencyField,
		SelectField,
		ButtonGroupField,
		DateField,
		PasswordInputField,
	},
	formComponents: {
		SubmitButton,
	},
});
