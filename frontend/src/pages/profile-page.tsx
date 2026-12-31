import { IconAdjustments, IconLock, IconUser } from "@tabler/icons-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileInfoForm } from "@/modules/profile/components/profile-info-form";
import { ProfilePasswordForm } from "@/modules/profile/components/profile-password-form";
import { ProfilePreferenceForm } from "@/modules/profile/components/profile-preference-form";
import { useProfile } from "@/modules/profile/hooks/use-profile";
import type { TProfileTab } from "@/modules/profile/interface";

export default function ProfilePage() {
	const {
		activeTab,
		profile,
		preferences,
		isLoadingSettings,
		hasTransactions,
		setActiveTab,
		updateProfile,
		updateAvatar,
		removeAvatar,
		updatePassword,
		updatePreferences,
	} = useProfile();

	return (
		<div className="space-y-5 lg:w-2/3">
			<Tabs
				value={activeTab}
				onValueChange={(value) => setActiveTab(value as TProfileTab)}
				className="gap-5"
			>
				<div className="border-border border-b pb-2">
					<TabsList variant="line">
						<TabsTrigger value="profile" className="p-5">
							<IconUser />
							Profile
						</TabsTrigger>
						<TabsTrigger value="password" className="p-5">
							<IconLock />
							Password
						</TabsTrigger>
						<TabsTrigger value="preference" className="p-5">
							<IconAdjustments />
							Preference
						</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="profile">
					<ProfileInfoForm
						key={`${profile.email}-${profile.fullName}-${profile.dateOfBirth}`}
						profile={profile}
						onSubmit={updateProfile}
						onAvatarChange={updateAvatar}
						onAvatarRemove={() => {
							void removeAvatar();
						}}
					/>
				</TabsContent>

				<TabsContent value="password">
					<ProfilePasswordForm onSubmit={updatePassword} />
				</TabsContent>

				<TabsContent value="preference">
					<ProfilePreferenceForm
						key={
							isLoadingSettings
								? "loading"
								: `${preferences.defaultCurrency}-${preferences.dateFormat}`
						}
						preferences={preferences}
						isCurrencyLocked={hasTransactions}
						onSubmit={updatePreferences}
					/>
				</TabsContent>
			</Tabs>
		</div>
	);
}
