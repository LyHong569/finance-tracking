import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TCategoryType, TRecordStatus } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";

import { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from "../constants";
import type {
	IApiCategory,
	ICategoryGroup,
	ICategoryItem,
	TCategoryColorKey,
	TCategoryIconKey,
} from "../interface";
import type { CategoryFormOutput } from "./use-category-form";
import { useGetCategoryList } from "./use-get-category-list";
import { useSaveCategory } from "./use-save-category";

const resolveIconKey = (icon: string | null): TCategoryIconKey =>
	icon && icon in CATEGORY_ICON_MAP ? (icon as TCategoryIconKey) : "wallet";

const resolveColorKey = (color: string | null): TCategoryColorKey =>
	color && color in CATEGORY_COLOR_MAP
		? (color as TCategoryColorKey)
		: "primary";

export const mapApiCategory = (category: IApiCategory): ICategoryItem => ({
	id: category.id,
	name: category.name,
	type: category.type,
	parentId: category.parentId,
	icon: resolveIconKey(category.icon),
	color: resolveColorKey(category.color),
	isArchived: category.isArchived,
});

export const useCategory = () => {
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryType, setSelectedCategoryType] =
		useState<TCategoryType>("expense");
	const [selectedRecordStatus, setSelectedRecordStatus] =
		useState<TRecordStatus>("active");

	const categoriesQuery = useGetCategoryList({ includeArchived: true });
	const saveCategoryMutation = useSaveCategory();

	useEffect(() => {
		if (categoriesQuery.error) {
			toast.error(
				getErrorMessage(categoriesQuery.error, "Failed to load categories"),
			);
		}
	}, [categoriesQuery.error]);

	const categories = useMemo(
		() => (categoriesQuery.data ?? []).map(mapApiCategory),
		[categoriesQuery.data],
	);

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

	const createCategory = useCallback(
		async (values: CategoryFormOutput) => {
			try {
				const created = await saveCategoryMutation.mutateAsync({
					body: {
						name: values.name,
						type: values.type,
						parentId: values.parentId ?? null,
						icon: values.icon,
						color: values.color,
					},
				});
				toast.success(`${created.name} created`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to create category"));
				return false;
			}
		},
		[saveCategoryMutation],
	);

	const updateCategory = useCallback(
		async (id: string, values: CategoryFormOutput) => {
			try {
				const updated = await saveCategoryMutation.mutateAsync({
					id,
					body: {
						name: values.name,
						parentId: values.parentId ?? null,
						icon: values.icon,
						color: values.color,
					},
				});
				toast.success(`${updated.name} updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update category"));
				return false;
			}
		},
		[saveCategoryMutation],
	);

	const persistArchived = useCallback(
		async (id: string, nextArchived: boolean) => {
			try {
				await saveCategoryMutation.mutateAsync({
					id,
					body: { isArchived: nextArchived },
				});
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update category status"));
				return false;
			}
		},
		[saveCategoryMutation],
	);

	const toggleArchiveCategory = useCallback(
		async (category: ICategoryItem) => {
			const previousArchived = category.isArchived;
			const nextArchived = !previousArchived;

			const ok = await persistArchived(category.id, nextArchived);
			if (!ok) return;

			const actionLabel = nextArchived ? "archived" : "restored";
			toast.success(`${category.name} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => {
						void persistArchived(category.id, previousArchived);
					},
				},
			});
		},
		[persistArchived],
	);

	return {
		categories,
		isLoading: categoriesQuery.isLoading,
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
		refetch: categoriesQuery.refetch,
	};
};
