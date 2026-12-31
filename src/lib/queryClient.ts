import { QueryClient } from '@tanstack/react-query'
import { ApiError, onUnauthorized } from './api'

/** Cache key for the signed-in user (see `src/lib/auth.ts`). */
export const sessionKey = ['session'] as const

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// The API answers fast; keep refetches polite.
			staleTime: 30_000,
			refetchOnWindowFocus: false,
			// Worker errors are final — retrying a 4xx just repeats the
			// same message at the user. Transient failures get one retry.
			retry: (failureCount, error) =>
				!(error instanceof ApiError) && failureCount < 1,
		},
		mutations: {
			retry: false,
		},
	},
})

// A 401 anywhere means the session cookie is gone: drop the cached user
// so the next route guard sends the visitor back to /signin.
onUnauthorized(() => {
	queryClient.setQueryData(sessionKey, null)
})
