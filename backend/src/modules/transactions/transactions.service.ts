import { AppError } from "@/core/http/errors";
import { toPaginated } from "@/core/schemas/query";
import { categoryRepository } from "@/modules/categories/categories.repository";
import { exchangeRateService } from "@/modules/exchange-rates/exchange-rates.service";
import { walletRepository } from "@/modules/wallets/wallets.repository";

import { transactionRepository as repo } from "./transactions.repository";
import type {
	CreateTransactionInput,
	ListTransactionsQuery,
	UpdateTransactionInput,
} from "./transactions.schema";

const generateNo = () =>
	`TRX-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

const assertWalletsOwned = async (userId: string, ids: string[]) => {
	if ((await walletRepository.countOwned(userId, ids)) !== ids.length) {
		throw new AppError("INVALID_WALLET");
	}
};

const assertCategoryMatches = async (
	userId: string,
	categoryId: string,
	type: string,
) => {
	const category = await categoryRepository.findOwned(userId, categoryId);
	if (category?.type !== type) {
		throw new AppError("INVALID_CATEGORY");
	}
};

const assertWalletMatches = async (userId: string, walletId: string) => {
	const wallet = await walletRepository.findOwned(userId, walletId);
	if (!wallet?.id) throw new AppError("INVALID_WALLET");
};

const getById = async (userId: string, id: string) => {
	const transaction = await repo.findById(userId, id);
	if (!transaction) {
		throw new AppError("TRANSACTION_NOT_FOUND");
	}
	return transaction;
};

export const transactionService = {
	getById,

	async list(userId: string, query: ListTransactionsQuery) {
		const { rows, total } = await repo.findMany(userId, query);
		return toPaginated(rows, total, query);
	},

	async create(userId: string, input: CreateTransactionInput) {
		const walletIds = [input.walletId];
		if (input.destinationWalletId) walletIds.push(input.destinationWalletId);
		await assertWalletsOwned(userId, walletIds);

		if (input.categoryId) {
			await assertCategoryMatches(userId, input.categoryId, input.type);
		}

		const exchangeRate =
			input.exchangeRate ??
			(await exchangeRateService.rateToBaseCurrency(userId, input.currency));

		return repo.create({ ...input, exchangeRate, userId, no: generateNo() });
	},

	async update(userId: string, id: string, input: UpdateTransactionInput) {
		const current = await getById(userId, id);

		const disallowed =
			current.type === "transfer"
				? input.categoryId
				: (input.destinationAmount ?? input.destinationWalletId);
		if (disallowed !== undefined) {
			throw new AppError("TRANSACTION_FIELD_NOT_ALLOWED");
		}

		if (input.walletId && current.walletId !== input.walletId) {
			await assertWalletMatches(userId, input.walletId);
		}

		if (
			input.destinationWalletId &&
			current.destinationWalletId !== input.destinationWalletId
		) {
			await assertWalletMatches(userId, input.destinationWalletId);
		}

		if (current.type === "transfer") {
			const nextWalletId = input.walletId ?? current.walletId;
			const nextDestinationWalletId =
				input.destinationWalletId ?? current.destinationWalletId;
			if (nextWalletId === nextDestinationWalletId) {
				throw new AppError("INVALID_WALLET");
			}
		}

		if (input.categoryId) {
			await assertCategoryMatches(userId, input.categoryId, current.type);
		}

		return repo.update(userId, id, input);
	},

	async remove(userId: string, id: string) {
		if (!(await repo.softDelete(userId, id))) {
			throw new AppError("TRANSACTION_NOT_FOUND");
		}
	},
};
