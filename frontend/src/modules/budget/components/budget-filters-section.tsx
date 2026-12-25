import { IconPlus, IconSearch, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { ICategoryItem } from "@/modules/category/interface";

import { BUDGET_LIFECYCLE_OPTIONS, BUDGET_PERIOD_FILTERS } from "../constants";
import type { TBudgetLifecycle, TBudgetPeriodFilter } from "../interface";

const ALL_CATEGORIES_VALUE = "ALL";

export interface IBudgetFiltersSectionProps {
	searchQuery: string;
	onSearchChange: (value: string) => void;
	categories: ICategoryItem[];
	selectedCategoryId: string | null;
	onCategoryChange: (value: string | null) => void;
	selectedPeriod: TBudgetPeriodFilter;
	onPeriodChange: (value: TBudgetPeriodFilter) => void;
	selectedLifecycle: TBudgetLifecycle;
	onLifecycleChange: (value: TBudgetLifecycle) => void;
	lifecycleCounts: Record<TBudgetLifecycle, number>;
	onAddBudget: () => void;
}

const getFilterButtonClassName = (isSelected: boolean) =>
	cn(
		"h-9 px-3 text-xs transition-colors",
		isSelected
			? "bg-secondary font-medium text-white hover:bg-secondary/90"
			: "bg-background text-neutral hover:text-foreground",
	);

export const BudgetFiltersSection: React.FC<IBudgetFiltersSectionProps> = ({
	searchQuery,
	onSearchChange,
	categories,
	selectedCategoryId,
	onCategoryChange,
	selectedPeriod,
	onPeriodChange,
	selectedLifecycle,
	onLifecycleChange,
	lifecycleCounts,
	onAddBudget,
}) => {
	const selectedCategory = categories.find(
		(cat) => cat.id === selectedCategoryId,
	);

	return (
		<div className="rounded-xl border border-border bg-card p-4">
			<div className="flex flex-wrap items-center gap-3">
				<div className="min-w-52 flex-1">
					<div className="relative max-w-md">
						<IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral" />
						<Input
							placeholder="Search budgets or categories..."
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

				<Select
					value={selectedCategoryId ?? ALL_CATEGORIES_VALUE}
					onValueChange={(val) =>
						onCategoryChange(!val || val === ALL_CATEGORIES_VALUE ? null : val)
					}
				>
					<SelectTrigger className="min-w-44 bg-background">
						<SelectValue placeholder="All Categories">
							{selectedCategory ? selectedCategory.name : "All Categories"}
						</SelectValue>
					</SelectTrigger>
					<SelectContent>
						<SelectItem value={ALL_CATEGORIES_VALUE}>All Categories</SelectItem>
						{categories.map((cat) => (
							<SelectItem key={cat.id} value={cat.id}>
								{cat.name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<ButtonGroup className="h-9">
					{BUDGET_PERIOD_FILTERS.map(({ value, label }) => {
						const isSelected = selectedPeriod === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onPeriodChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label}
							</Button>
						);
					})}
				</ButtonGroup>

				<ButtonGroup className="h-9">
					{BUDGET_LIFECYCLE_OPTIONS.map(({ value, label }) => {
						const isSelected = selectedLifecycle === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onLifecycleChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label} ({lifecycleCounts[value]})
							</Button>
						);
					})}
				</ButtonGroup>

				<Button
					type="button"
					size="sm"
					variant="outline"
					onClick={onAddBudget}
					className="h-9 bg-background px-3 text-neutral text-xs transition-colors hover:text-foreground"
				>
					<IconPlus />
					Add Budget
				</Button>
			</div>
		</div>
	);
};
