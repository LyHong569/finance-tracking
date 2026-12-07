import { AppError } from "@/core/http/errors";
import { toPaginated } from "@/core/schemas/query";
import { categoryRepository } from "@/modules/categories/categories.repository";

import { budgetRepository as repo } from "./budgets.repository";
import {
	budgetRangeError,
	type CreateBudgetInput,
	type ListBudgetsQuery,
	type UpdateBudgetInput,
} from "./budgets.schema";

const assertExpenseCategory = async (userId: string, categoryId: string) => {
	const category = await categoryRepository.findOwned(userId, categoryId);
	if (category?.type !== "expense") {
		throw new AppError("INVALID_CATEGORY");
	}
};

const getById = async (userId: string, id: string) => {
	const budget = await repo.findById(userId, id);
	if (!budget) {
		throw new AppError("BUDGET_NOT_FOUND");
	}
	return budget;
};

export const budgetService = {
	getById,

	async list(userId: string, query: ListBudgetsQuery) {
		const { rows, total } = await repo.findMany(userId, query);
		return toPaginated(rows, total, query);
	},

	async create(userId: string, input: CreateBudgetInput) {
		if (input.categoryId) {
			await assertExpenseCategory(userId, input.categoryId);
		}
		return repo.create({ ...input, userId });
	},

	async update(userId: string, id: string, input: UpdateBudgetInput) {
		const current = await getById(userId, id);

		const rangeError = budgetRangeError({ ...current, ...input });
		if (rangeError) {
			throw new AppError("INVALID_DATE_RANGE", rangeError);
		}

		if (input.categoryId) {
			await assertExpenseCategory(userId, input.categoryId);
		}

		return repo.update(userId, id, input);
	},

	async remove(userId: string, id: string) {
		if (!(await repo.softDelete(userId, id))) {
			throw new AppError("BUDGET_NOT_FOUND");
		}
	},
};
