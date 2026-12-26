import { IconMail, IconPhoto, IconTrash, IconUser } from "@tabler/icons-react";
import type React from "react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";

import { ACCEPTED_AVATAR_TYPES, getInitials } from "../constants";
import {
	type ProfileFormOutput,
	useProfileForm,
} from "../hooks/use-profile-form";
import type { IUserProfile } from "../interface";

export interface IProfileInfoFormProps {
	profile: IUserProfile;
	onSubmit: (values: ProfileFormOutput) => void | Promise<void>;
	onAvatarChange: (file: File) => void;
	onAvatarRemove: () => void;
}

export const ProfileInfoForm: React.FC<IProfileInfoFormProps> = ({
	profile,
	onSubmit,
	onAvatarChange,
	onAvatarRemove,
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const form = useProfileForm({
		defaultValues: {
			fullName: profile.fullName,
			email: profile.email,
			dateOfBirth: profile.dateOfBirth,
		},
		onSubmit,
	});

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			onAvatarChange(file);
		}
		e.target.value = "";
	};

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="overflow-hidden rounded-md border border-border bg-card"
		>
			<div className="flex flex-wrap items-center gap-3 p-5">
				<form.Subscribe selector={(state) => state.values.fullName}>
					{(fullName) =>
						profile.avatarUrl ? (
							<img
								src={profile.avatarUrl}
								alt={fullName || "Profile avatar"}
								className="size-12 shrink-0 rounded-full border border-border object-cover"
							/>
						) : (
							<div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success-container font-semibold text-base text-on-success-container">
								{getInitials(fullName || profile.fullName)}
							</div>
						)
					}
				</form.Subscribe>

				<div className="min-w-0 flex-1">
					<p className="truncate font-medium text-foreground text-sm">
						Personal Profile
					</p>
					<span className="text-neutral text-xs">
						Update your display name, email address, and date of birth
					</span>
				</div>

				<input
					ref={fileInputRef}
					type="file"
					accept={ACCEPTED_AVATAR_TYPES.join(",")}
					onChange={handleFileChange}
					className="hidden"
					aria-label="Upload profile photo"
				/>

				<div className="flex items-center gap-2">
					{profile.avatarUrl && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={onAvatarRemove}
							className="text-destructive hover:text-destructive"
						>
							<IconTrash className="size-4" />
							Remove
						</Button>
					)}
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => fileInputRef.current?.click()}
					>
						<IconPhoto className="size-4" />
						Change Photo
					</Button>
				</div>
			</div>

			<hr className="border-border" />

			<div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
				<form.AppField name="fullName">
					{(field) => (
						<field.TextField
							label="Full Name"
							icon={IconUser}
							autoComplete="name"
							placeholder="e.g. John Doe"
						/>
					)}
				</form.AppField>

				<form.AppField name="email">
					{(field) => (
						<field.TextField
							label="Email Address"
							type="email"
							icon={IconMail}
							autoComplete="email"
							placeholder="example@gmail.com"
						/>
					)}
				</form.AppField>

				<form.AppField name="dateOfBirth">
					{(field) => (
						<field.DateField
							label="Date of Birth"
							placeholder="Select date of birth"
							captionLayout="dropdown"
							disableFuture
						/>
					)}
				</form.AppField>
			</div>

			<div className="flex items-center justify-end gap-2 border-border border-t bg-muted px-5 py-3">
				<form.AppForm>
					<form.SubmitButton label="Save Profile" submittingLabel="Saving..." />
				</form.AppForm>
			</div>
		</form>
	);
};
