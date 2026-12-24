import { WalletCard } from "@/modules/wallet/components/wallet-card";
import { WalletFilterSection } from "@/modules/wallet/components/wallet-filter-section";
import { useWallet } from "@/modules/wallet/hooks/use-wallet";

export default function WalletPage() {
	const {
		selectedType,
		selectedStatus,
		statusCounts,
		filteredWallets,
		setSelectedType,
		setSelectedStatus,
		toggleArchiveWallet,
	} = useWallet();

	return (
		<div className="space-y-5">
			<WalletFilterSection
				selectedType={selectedType}
				onTypeChange={setSelectedType}
				selectedStatus={selectedStatus}
				onStatusChange={setSelectedStatus}
				statusCounts={statusCounts}
				onAddWallet={() => {}}
			/>

			<div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
				{filteredWallets.map((wallet) => (
					<WalletCard
						key={wallet.id}
						type={wallet.type}
						title={wallet.title}
						description={wallet.description}
						currencyCode={wallet.currencyCode}
						liveBalance={wallet.liveBalance}
						isArchived={wallet.status === "archived"}
						onViewLedger={() => {}}
						onEdit={() => {}}
						onArchive={() => toggleArchiveWallet(wallet)}
					/>
				))}
			</div>
		</div>
	);
}
