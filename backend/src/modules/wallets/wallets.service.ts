import { AppError } from "@/core/http/errors";

import { walletRepository as repo } from "./wallets.repository";
import type {
	CreateWalletInput,
	ListWalletsQuery,
	UpdateWalletInput,
} from "./wallets.schema";

const getById = async (userId: string, id: string) => {
	const wallet = await repo.findById(userId, id);
	if (!wallet) {
		throw new AppError("WALLET_NOT_FOUND");
	}
	return wallet;
};

export const walletService = {
	getById,

	async list(userId: string, query: ListWalletsQuery) {
		return { data: await repo.findMany(userId, query) };
	},

	async create(userId: string, input: CreateWalletInput) {
		const { id } = await repo.create({ ...input, userId });
		return getById(userId, id);
	},

	async update(userId: string, id: string, input: UpdateWalletInput) {
		if (!(await repo.update(userId, id, input))) {
			throw new AppError("WALLET_NOT_FOUND");
		}
		return getById(userId, id);
	},

	async remove(userId: string, id: string) {
		if (!(await repo.softDelete(userId, id))) {
			throw new AppError("WALLET_NOT_FOUND");
		}
	},
};
