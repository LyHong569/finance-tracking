import {
	IconArchive,
	IconArchiveOff,
	IconChevronDown,
	IconEdit,
	IconPlus,
} from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from "../constants";
import type { ICategoryGroup, ICategoryItem } from "../interface";

export interface ICategoryGroupCardProps {
	group: ICategoryGroup;
	forceExpanded?: boolean;
	onEdit: (category: ICategoryItem) => void;
	onAddSubCategory: (parent: ICategoryItem) => void;
	onArchive: (category: ICategoryItem) => void;
}

export const CategoryGroupCard: React.FC<ICategoryGroupCardProps> = ({
	group,
	forceExpanded = false,
	onEdit,
	onAddSubCategory,
	onArchive,
}) => {
	const [isExpanded, setIsExpanded] = useState(true);
	const { parent, children } = group;
	const hasChildren = children.length > 0;
	const showChildren = hasChildren && (forceExpanded || isExpanded);

	const subtitle =
		children.length === 1
			? "1 sub-category"
			: `${children.length} sub-categories`;

	return (
		<div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
			<CategoryRow
				isParent
				category={parent}
				subtitle={parent.parentId === null ? subtitle : undefined}
				canToggle={hasChildren}
				isExpanded={showChildren}
				onToggleExpand={() => setIsExpanded((prev) => !prev)}
				onEdit={() => onEdit(parent)}
				onAddSubCategory={() => onAddSubCategory(parent)}
				onArchive={() => onArchive(parent)}
			/>

			{showChildren &&
				children.map((child) => (
					<CategoryRow
						key={child.id}
						category={child}
						onEdit={() => onEdit(child)}
						onArchive={() => onArchive(child)}
					/>
				))}
		</div>
	);
};

interface ICategoryRowProps {
	isParent?: boolean;
	category: ICategoryItem;
	subtitle?: string;
	canToggle?: boolean;
	isExpanded?: boolean;
	onToggleExpand?: () => void;
	onEdit: () => void;
	onAddSubCategory?: () => void;
	onArchive: () => void;
}

const CategoryRow: React.FC<ICategoryRowProps> = ({
	isParent = false,
	category,
	subtitle,
	canToggle = false,
	isExpanded = false,
	onToggleExpand,
	onEdit,
	onAddSubCategory,
	onArchive,
}) => {
	const Icon = CATEGORY_ICON_MAP[category.icon].icon;
	const colorClassName = CATEGORY_COLOR_MAP[category.color].containerClassName;

	return (
		<div
			className={cn(
				"flex items-center gap-2 p-4 sm:p-5",
				isParent ? "bg-muted" : "bg-card pl-10 sm:pl-14",
			)}
		>
			{isParent && (
				<Button
					type="button"
					variant="ghost"
					size="icon"
					disabled={!canToggle}
					aria-expanded={canToggle ? isExpanded : undefined}
					aria-label={
						isExpanded ? `Collapse ${category.name}` : `Expand ${category.name}`
					}
					onClick={onToggleExpand}
					className={cn(
						"size-7 shrink-0 text-neutral",
						!canToggle && "invisible",
					)}
				>
					<IconChevronDown
						className={cn(
							"size-4 transition-transform duration-150",
							!isExpanded && "-rotate-90",
						)}
					/>
				</Button>
			)}

			<div
				className={cn(
					"shrink-0 p-2.5",
					isParent ? "rounded-md" : "rounded-full",
					colorClassName,
				)}
			>
				<Icon className="size-5" />
			</div>

			<div className="min-w-0 flex-1 pl-1">
				<h5 className="truncate tracking-tight">{category.name}</h5>
				{Boolean(subtitle) && (
					<span className="font-light text-neutral text-sm">{subtitle}</span>
				)}
			</div>

			{isParent ? (
				<div className="flex items-center gap-1">
					{!category.isArchived &&
						category.parentId === null &&
						onAddSubCategory && (
							<Button
								type="button"
								variant="link"
								size="sm"
								onClick={onAddSubCategory}
								className="text-primary"
							>
								<IconPlus />
								Sub-category
							</Button>
						)}

					<Button
						type="button"
						variant="link"
						size="sm"
						onClick={onEdit}
						className="text-neutral"
					>
						Edit
					</Button>

					<Button
						type="button"
						variant="link"
						size="sm"
						onClick={onArchive}
						className="text-neutral"
					>
						{category.isArchived ? "Unarchive" : "Archive"}
					</Button>
				</div>
			) : (
				<div className="flex items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={`Edit ${category.name}`}
						onClick={onEdit}
					>
						<IconEdit className="size-4 text-neutral" />
					</Button>

					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={
							category.isArchived
								? `Unarchive ${category.name}`
								: `Archive ${category.name}`
						}
						onClick={onArchive}
					>
						{category.isArchived ? (
							<IconArchiveOff className="size-4 text-neutral" />
						) : (
							<IconArchive className="size-4 text-neutral" />
						)}
					</Button>
				</div>
			)}
		</div>
	);
};
