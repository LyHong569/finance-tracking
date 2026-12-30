import { IconX } from "@tabler/icons-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { CategoryFilterSection } from "@/modules/category/components/category-filter-section";
import { CategoryForm } from "@/modules/category/components/category-form";
import { CategoryGroupCard } from "@/modules/category/components/category-group-card";
import { useCategory } from "@/modules/category/hooks/use-category";
import type {
	CategoryFormInput,
	CategoryFormOutput,
} from "@/modules/category/hooks/use-category-form";
import type { ICategoryItem } from "@/modules/category/interface";
import type { TCategoryType } from "@/types/interface";

type TCategoryDrawerState =
	| { mode: "create"; parentId: string | null; type: TCategoryType }
	| { mode: "edit"; category: ICategoryItem }
	| null;

export default function CategoryPage() {
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";

	const [drawerState, setDrawerState] = useState<TCategoryDrawerState>(null);

	const {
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
	} = useCategory();

	const handleOpenCreate = () => {
		setDrawerState({
			mode: "create",
			parentId: null,
			type: selectedCategoryType,
		});
	};

	const handleOpenCreateSubCategory = (parent: ICategoryItem) => {
		setDrawerState({
			mode: "create",
			parentId: parent.id,
			type: parent.type,
		});
	};

	const handleOpenEdit = (category: ICategoryItem) => {
		setDrawerState({ mode: "edit", category });
	};

	const handleCloseDrawer = () => {
		setDrawerState(null);
	};

	const handleFormSubmit = async (values: CategoryFormOutput) => {
		if (!drawerState) return;

		const ok =
			drawerState.mode === "edit"
				? await updateCategory(drawerState.category.id, values)
				: await createCategory(values);
		if (ok) setDrawerState(null);
	};

	const formDefaultValues: Partial<CategoryFormInput> | undefined = drawerState
		? drawerState.mode === "edit"
			? {
					name: drawerState.category.name,
					type: drawerState.category.type,
					parentId: drawerState.category.parentId,
					icon: drawerState.category.icon,
					color: drawerState.category.color,
				}
			: {
					type: drawerState.type,
					parentId: drawerState.parentId,
				}
		: undefined;

	const isEditing = drawerState?.mode === "edit";
	const drawerTitle = isEditing
		? "Edit Category"
		: drawerState?.parentId
			? "New Sub-category"
			: "New Category";
	const drawerDescription = isEditing
		? "Update category name, hierarchy, icon, or color."
		: "Create a category to organize and track your transactions.";

	return (
		<div className="space-y-5">
			<CategoryFilterSection
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
				selectedCategoryType={selectedCategoryType}
				onCategoryTypeChange={setSelectedCategoryType}
				selectedRecordStatus={selectedRecordStatus}
				onRecordStatusChange={setSelectedRecordStatus}
				statusCounts={statusCounts}
				onAddCategory={handleOpenCreate}
			/>

			{groupedCategories.length > 0 ? (
				<div className="space-y-4">
					{groupedCategories.map((group) => (
						<CategoryGroupCard
							key={group.parent.id}
							group={group}
							forceExpanded={Boolean(searchQuery.trim())}
							onEdit={handleOpenEdit}
							onAddSubCategory={handleOpenCreateSubCategory}
							onArchive={toggleArchiveCategory}
						/>
					))}
				</div>
			) : (
				<div className="rounded-xl border border-border bg-card p-10 text-center">
					<p className="text-neutral text-sm">
						No {selectedRecordStatus} {selectedCategoryType} categories found.
					</p>
				</div>
			)}

			<Drawer
				open={drawerState !== null}
				onOpenChange={(open) => {
					if (!open) handleCloseDrawer();
				}}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>{drawerTitle}</DrawerTitle>
							<DrawerDescription>{drawerDescription}</DrawerDescription>
						</div>
						<DrawerClose
							render={
								<Button
									variant="ghost"
									size="icon"
									className="size-8 rounded-full text-neutral hover:text-foreground"
								/>
							}
						>
							<IconX className="size-4" />
							<span className="sr-only">Close</span>
						</DrawerClose>
					</DrawerHeader>

					{drawerState && (
						<CategoryForm
							key={
								drawerState.mode === "edit"
									? drawerState.category.id
									: `create-${drawerState.type}-${drawerState.parentId ?? "root"}`
							}
							defaultValues={formDefaultValues}
							isEditing={isEditing}
							editingId={
								drawerState.mode === "edit"
									? drawerState.category.id
									: undefined
							}
							parentCategories={parentCategories}
							submitLabel={isEditing ? "Save Changes" : "Create Category"}
							onSubmit={handleFormSubmit}
							onCancel={handleCloseDrawer}
						/>
					)}
				</DrawerContent>
			</Drawer>
		</div>
	);
}
