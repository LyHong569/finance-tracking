import { IconPlus, IconSearch, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import { CATEGORY_TYPE_FILTERS, RECORD_STATUS_FILTERS } from "@/configs/data";
import type { TCategoryType, TRecordStatus } from "@/types/interface";

export interface ICategoryFilterSectionProps {
	searchQuery: string;
	onSearchChange: (value: string) => void;
	selectedCategoryType: TCategoryType;
	onCategoryTypeChange: (value: TCategoryType) => void;
	selectedRecordStatus: TRecordStatus;
	onRecordStatusChange: (value: TRecordStatus) => void;
	statusCounts: Record<TRecordStatus, number>;
	onAddCategory: () => void;
}

const getFilterButtonClassName = (isSelected: boolean) =>
	cn(
		"h-9 px-3 text-xs transition-colors",
		isSelected
			? "bg-secondary font-medium text-white hover:bg-secondary/90"
			: "bg-background text-neutral hover:text-foreground",
	);

export const CategoryFilterSection: React.FC<ICategoryFilterSectionProps> = ({
	searchQuery,
	onSearchChange,
	selectedCategoryType,
	onCategoryTypeChange,
	selectedRecordStatus,
	onRecordStatusChange,
	statusCounts,
	onAddCategory,
}) => {
	return (
		<div className="rounded-xl border border-border bg-card p-4">
			<div className="flex flex-wrap items-center gap-3">
				<div className="min-w-52 flex-1">
					<div className="relative max-w-md">
						<IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral" />
						<Input
							placeholder="Search categories..."
							value={searchQuery}
							onChange={(e) => onSearchChange(e.target.value)}
							className="bg-background pl-9"
						/>
						{searchQuery && (
							<button
								type="button"
								aria-label="Clear search"
								onClick={() => onSearchChange("")}
								className="absolute top-1/2 right-2.5 -translate-y-1/2 text-neutral hover:text-foreground"
							>
								<IconX className="size-4" />
							</button>
						)}
					</div>
				</div>

				<ButtonGroup className="h-9">
					{CATEGORY_TYPE_FILTERS.map(({ value, label }) => {
						const isSelected = selectedCategoryType === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onCategoryTypeChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label}
							</Button>
						);
					})}
				</ButtonGroup>

				<ButtonGroup className="h-9">
					{RECORD_STATUS_FILTERS.map(({ value, label }) => {
						const isSelected = selectedRecordStatus === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onRecordStatusChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label} ({statusCounts[value]})
							</Button>
						);
					})}
				</ButtonGroup>

				<Button
					type="button"
					size="sm"
					variant="outline"
					onClick={onAddCategory}
					className="h-9 bg-background px-3 text-neutral text-xs transition-colors hover:text-foreground"
				>
					<IconPlus />
					Add Category
				</Button>
			</div>
		</div>
	);
};
