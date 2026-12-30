import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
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
	const [categories, setCategories] = useState<ICategoryItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryType, setSelectedCategoryType] =
		useState<TCategoryType>("expense");
	const [selectedRecordStatus, setSelectedRecordStatus] =
		useState<TRecordStatus>("active");

	const fetchCategories = useCallback(async (signal?: AbortSignal) => {
		setIsLoading(true);
		try {
			const rows = await api.get<IApiCategory[]>(
				"/api/categories",
				{ includeArchived: true },
				signal,
			);
			setCategories(rows.map(mapApiCategory));
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") return;
			toast.error(getErrorMessage(error, "Failed to load categories"));
		} finally {
			if (!signal?.aborted) setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		void fetchCategories(controller.signal);
		return () => controller.abort();
	}, [fetchCategories]);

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

	const createCategory = useCallback(async (values: CategoryFormOutput) => {
		try {
			const created = await api.post<IApiCategory>("/api/categories", {
				name: values.name,
				type: values.type,
				parentId: values.parentId ?? null,
				icon: values.icon,
				color: values.color,
			});
			const item = mapApiCategory(created);
			setCategories((prev) => [item, ...prev]);
			toast.success(`${item.name} created`);
			return true;
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to create category"));
			return false;
		}
	}, []);

	const updateCategory = useCallback(
		async (id: string, values: CategoryFormOutput) => {
			try {
				const updated = await api.patch<IApiCategory>(`/api/categories/${id}`, {
					name: values.name,
					parentId: values.parentId ?? null,
					icon: values.icon,
					color: values.color,
				});
				const item = mapApiCategory(updated);
				setCategories((prev) =>
					prev.map((category) => (category.id === id ? item : category)),
				);
				toast.success(`${item.name} updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update category"));
				return false;
			}
		},
		[],
	);

	const persistArchived = useCallback(
		async (id: string, nextArchived: boolean, revertArchived: boolean) => {
			setCategories((prev) =>
				prev.map((c) => (c.id === id ? { ...c, isArchived: nextArchived } : c)),
			);
			try {
				const updated = await api.patch<IApiCategory>(`/api/categories/${id}`, {
					isArchived: nextArchived,
				});
				const item = mapApiCategory(updated);
				setCategories((prev) => prev.map((c) => (c.id === id ? item : c)));
				return true;
			} catch (error) {
				setCategories((prev) =>
					prev.map((c) =>
						c.id === id ? { ...c, isArchived: revertArchived } : c,
					),
				);
				toast.error(getErrorMessage(error, "Failed to update category status"));
				return false;
			}
		},
		[],
	);

	const toggleArchiveCategory = useCallback(
		async (category: ICategoryItem) => {
			const previousArchived = category.isArchived;
			const nextArchived = !previousArchived;

			const ok = await persistArchived(
				category.id,
				nextArchived,
				previousArchived,
			);
			if (!ok) return;

			const actionLabel = nextArchived ? "archived" : "restored";
			toast.success(`${category.name} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => {
						void persistArchived(category.id, previousArchived, nextArchived);
					},
				},
			});
		},
		[persistArchived],
	);

	return {
		categories,
		isLoading,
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
		refetch: fetchCategories,
	};
};
