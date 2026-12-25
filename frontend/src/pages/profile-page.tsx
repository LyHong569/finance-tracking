import { IconAdjustments, IconLock, IconUser } from "@tabler/icons-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProfilePage() {
	return (
		<div className="space-y-5 lg:w-2/3">
			<Tabs defaultValue="profile" className="border-border border-b pb-2">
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
			</Tabs>

			<div className="rounded-md border border-border bg-card p-5"></div>
		</div>
	);
}
