import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TCategoryType, TRecordStatus } from "@/types/interface";

import { CATEGORIES } from "../constants";
import type { ICategoryGroup, ICategoryItem } from "../interface";
import type { CategoryFormOutput } from "./use-category-form";

interface IUseCategoryOptions {
	initialData?: ICategoryItem[];
}

export const useCategory = (options: IUseCategoryOptions = {}) => {
	const { initialData = CATEGORIES } = options;

	const [categories, setCategories] = useState<ICategoryItem[]>(initialData);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryType, setSelectedCategoryType] =
		useState<TCategoryType>("expense");
	const [selectedRecordStatus, setSelectedRecordStatus] =
		useState<TRecordStatus>("active");

	const parentCategories = useMemo(
		() =>
			categories.filter(
				(category) => category.parentId === null && !category.isArchived,
			),
		[categories],
	);

	const statusCounts = useMemo(
		() =>
			categories.reduce<Record<TRecordStatus, number>>(
				(counts, category) => {
					if (category.type !== selectedCategoryType) return counts;
					if (category.isArchived) {
						counts.archived += 1;
					} else {
						counts.active += 1;
					}
					return counts;
				},
				{ active: 0, archived: 0 },
			),
		[categories, selectedCategoryType],
	);

	const groupedCategories = useMemo<ICategoryGroup[]>(() => {
		const isViewingArchived = selectedRecordStatus === "archived";
		const query = searchQuery.trim().toLowerCase();

		const matchingByTypeAndStatus = categories.filter(
			(category) =>
				category.type === selectedCategoryType &&
				category.isArchived === isViewingArchived,
		);

		const parentIds = new Set(
			matchingByTypeAndStatus
				.filter((cat) => cat.parentId === null)
				.map((cat) => cat.id),
		);

		const childrenByParentId = new Map<string, ICategoryItem[]>();
		const standaloneItems: ICategoryItem[] = [];

		for (const cat of matchingByTypeAndStatus) {
			if (cat.parentId === null) continue;
			if (parentIds.has(cat.parentId)) {
				const list = childrenByParentId.get(cat.parentId) ?? [];
				list.push(cat);
				childrenByParentId.set(cat.parentId, list);
			} else {
				standaloneItems.push(cat);
			}
		}

		const topLevel = [
			...matchingByTypeAndStatus.filter((cat) => cat.parentId === null),
			...standaloneItems,
		];

		return topLevel.reduce<ICategoryGroup[]>((groups, parent) => {
			const children = childrenByParentId.get(parent.id) ?? [];

			if (!query) {
				groups.push({ parent, children });
				return groups;
			}

			const parentMatches = parent.name.toLowerCase().includes(query);
			const matchingChildren = children.filter((child) =>
				child.name.toLowerCase().includes(query),
			);

			if (parentMatches || matchingChildren.length > 0) {
				groups.push({
					parent,
					children: parentMatches ? children : matchingChildren,
				});
			}

			return groups;
		}, []);
	}, [categories, searchQuery, selectedCategoryType, selectedRecordStatus]);

	const createCategory = useCallback((values: CategoryFormOutput) => {
		const created: ICategoryItem = {
			id: `cat-${Date.now()}`,
			name: values.name,
			type: values.type,
			parentId: values.parentId,
			icon: values.icon,
			color: values.color,
			isArchived: false,
		};
		setCategories((prev) => [created, ...prev]);
		toast.success(`${created.name} created`);
	}, []);

	const updateCategory = useCallback(
		(id: string, values: CategoryFormOutput) => {
			setCategories((prev) =>
				prev.map((category) =>
					category.id === id
						? {
								...category,
								name: values.name,
								parentId: values.parentId,
								icon: values.icon,
								color: values.color,
							}
						: category,
				),
			);
			toast.success(`${values.name} updated`);
		},
		[],
	);

	const setCategoryArchived = useCallback((id: string, isArchived: boolean) => {
		setCategories((prev) =>
			prev.map((category) =>
				category.id === id ? { ...category, isArchived } : category,
			),
		);
	}, []);

	const toggleArchiveCategory = useCallback(
		(category: ICategoryItem) => {
			const previousArchived = category.isArchived;
			const nextArchived = !previousArchived;

			setCategoryArchived(category.id, nextArchived);

			const actionLabel = nextArchived ? "archived" : "restored";
			toast.success(`${category.name} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => setCategoryArchived(category.id, previousArchived),
				},
			});
		},
		[setCategoryArchived],
	);

	return {
		categories,
		parentCategories,
		searchQuery,
		selectedCategoryType,
		selectedRecordStatus,
		statusCounts,
		groupedCategories,
		setSearchQuery,
		setSelectedCategoryType,
		setSelectedRecordStatus,
		createCategory,
		updateCategory,
		toggleArchiveCategory,
	};
};
