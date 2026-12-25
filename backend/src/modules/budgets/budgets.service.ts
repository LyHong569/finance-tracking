import { AppError } from "@/core/http/errors";
import { toPaginated } from "@/core/schemas/query";
import { categoryRepository } from "@/modules/categories/categories.repository";

import {
	type BudgetWindow,
	getBudgetHistoryWindows,
	getCurrentBudgetWindow,
} from "./budgets.period";
import { budgetRepository as repo } from "./budgets.repository";
import {
	type BudgetHistoryQuery,
	budgetRangeError,
	type CreateBudgetInput,
	type ListBudgetsQuery,
	type UpdateBudgetInput,
} from "./budgets.schema";

type BudgetRow = NonNullable<Awaited<ReturnType<typeof repo.findById>>>;

const getBudgetHealth = (spent: number, amount: number) => {
	if (amount <= 0) return "on_track" as const;
	const ratio = spent / amount;
	if (ratio > 1) return "over" as const;
	if (ratio >= 0.8) return "near" as const;
	return "on_track" as const;
};

const enrichWithCurrentPeriod = async (userId: string, budget: BudgetRow) => {
	const currentPeriod = getCurrentBudgetWindow(budget);
	const spent = await repo.sumExpenseSpent(
		userId,
		budget.categoryId,
		currentPeriod.start,
		currentPeriod.end,
	);
	return {
		...budget,
		spent,
		currentPeriod,
	};
};

const assertExpenseCategory = async (userId: string, categoryId: string) => {
	const category = await categoryRepository.findOwned(userId, categoryId);
	if (category?.type !== "expense") {
		throw new AppError("INVALID_CATEGORY");
	}
};

const findOwnedBudget = async (userId: string, id: string) => {
	const budget = await repo.findById(userId, id);
	if (!budget) {
		throw new AppError("BUDGET_NOT_FOUND");
	}
	return budget;
};

export const budgetService = {
	async getById(userId: string, id: string) {
		const budget = await findOwnedBudget(userId, id);
		return enrichWithCurrentPeriod(userId, budget);
	},

	async list(userId: string, query: ListBudgetsQuery) {
		const { rows, total } = await repo.findMany(userId, query);
		const enriched = await Promise.all(
			rows.map((budget) => enrichWithCurrentPeriod(userId, budget)),
		);
		return toPaginated(enriched, total, query);
	},

	async getHistory(userId: string, id: string, query: BudgetHistoryQuery) {
		const budget = await findOwnedBudget(userId, id);
		const windows = getBudgetHistoryWindows(budget, undefined, query.limit);
		if (windows.length === 0) {
			return { budget, periods: [] };
		}

		const rangeStart = windows[windows.length - 1].start;
		const rangeEnd = windows[0].end;

		const spentByBucket =
			budget.period === "custom"
				? new Map([
						[
							windows[0].bucketStart,
							await repo.sumExpenseSpent(
								userId,
								budget.categoryId,
								rangeStart,
								rangeEnd,
							),
						],
					])
				: await repo.sumExpenseByPeriod(
						userId,
						budget.categoryId,
						budget.period,
						rangeStart,
						rangeEnd,
					);

		const amountNum = Number(budget.amount);
		const periods = windows.map((window: BudgetWindow) => {
			const spent = spentByBucket.get(window.bucketStart) ?? "0.00";
			const spentNum = Number(spent);

			return {
				startDate: window.start,
				endDate: window.end,
				label: window.label,
				isCurrent: window.isCurrent,
				amount: budget.amount,
				spent,
				remaining: (amountNum - spentNum).toFixed(2),
				utilizationPercent:
					amountNum > 0 ? Math.round((spentNum / amountNum) * 100) : 0,
				health: getBudgetHealth(spentNum, amountNum),
			};
		});

		return { budget, periods };
	},

	async create(userId: string, input: CreateBudgetInput) {
		if (input.categoryId) {
			await assertExpenseCategory(userId, input.categoryId);
		}
		return repo.create({ ...input, userId });
	},

	async update(userId: string, id: string, input: UpdateBudgetInput) {
		const current = await findOwnedBudget(userId, id);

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
