import { AppError } from "@/core/http/errors";

import { categoryRepository as repo } from "./categories.repository";
import type {
	CreateCategoryInput,
	ListCategoriesQuery,
	UpdateCategoryInput,
} from "./categories.schema";

type CategoryType = CreateCategoryInput["type"];

const assertValidParent = async (
	userId: string,
	parentId: string,
	type: CategoryType,
	childId?: string,
) => {
	const parent = await repo.findOwned(userId, parentId);
	const isValid =
		parent &&
		parentId !== childId &&
		parent.type === type &&
		parent.parentId === null;
	if (!isValid) {
		throw new AppError("INVALID_PARENT_CATEGORY");
	}
};

const getById = async (userId: string, id: string) => {
	const category = await repo.findById(userId, id);
	if (!category) {
		throw new AppError("CATEGORY_NOT_FOUND");
	}
	return category;
};

export const categoryService = {
	getById,

	async list(userId: string, query: ListCategoriesQuery) {
		return { data: await repo.findMany(userId, query) };
	},

	async create(userId: string, input: CreateCategoryInput) {
		if (input.parentId) {
			await assertValidParent(userId, input.parentId, input.type);
		}
		return repo.create({ ...input, userId });
	},

	async update(userId: string, id: string, input: UpdateCategoryInput) {
		const current = await getById(userId, id);

		if (input.parentId) {
			await assertValidParent(userId, input.parentId, current.type, id);
			if ((await repo.countChildren(userId, id)) > 0) {
				throw new AppError("INVALID_PARENT_CATEGORY");
			}
		}

		return repo.update(userId, id, input);
	},

	async remove(userId: string, id: string) {
		if ((await repo.countChildren(userId, id)) > 0) {
			throw new AppError("CATEGORY_HAS_CHILDREN");
		}
		if (!(await repo.softDelete(userId, id))) {
			throw new AppError("CATEGORY_NOT_FOUND");
		}
	},
};
