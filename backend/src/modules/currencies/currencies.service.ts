import { currencyRepository as repo } from "./currencies.repository";

export const currencyService = {
	async list() {
		return { data: await repo.findMany() };
	},
};
