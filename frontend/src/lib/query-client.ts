import { QueryClient } from "@tanstack/react-query";

/**
 * Default react query provider
 *
 * @link https://betterprogramming.pub/7-tips-for-using-react-query-in-large-projects-22ccc49d61c2
 * @link https://tkdodo.eu/blog/react-query-error-handling#the-global-callbacks
 * @link https://kentcdodds.com/blog/use-react-error-boundary-to-handle-errors-in-react
 */
export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
			staleTime: 30000,
		},
	},
});
