import type React from "react";

import type { OverviewWallet } from "../interface";
import { OverviewSectionCard } from "./overview-section-card";

interface OverviewWalletsProps {
	wallets: OverviewWallet[];
}

export const OverviewWallets: React.FC<OverviewWalletsProps> = ({
	wallets,
}) => {
	return (
		<OverviewSectionCard
			title="Wallets"
			actionLabel={`${wallets.length} active`}
		>
			<div className="grid gap-3 md:grid-cols-2">
				{wallets.map((wallet) => (
					<div
						key={wallet.id}
						className="space-y-1 rounded-lg border border-border bg-muted p-3"
					>
						<div className="flex items-center justify-between gap-2">
							<span className="truncate text-neutral text-sm">
								{wallet.label}
							</span>
							<span className="font-medium text-primary text-xs">
								{wallet.currencyCode}
							</span>
						</div>

						<h3 className="tracking-tight tabular-nums">{wallet.amount}</h3>

						{wallet.exchangeAmount && (
							<span className="block font-light text-neutral text-xs tabular-nums">
								≈ {wallet.exchangeAmount}
							</span>
						)}
					</div>
				))}
			</div>
		</OverviewSectionCard>
	);
};
