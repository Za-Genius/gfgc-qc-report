import { redirect } from '@tanstack/react-router'
import { ApiError, apiFetch } from './api'
import type { ApiEnvelope, ApiUser } from './apiTypes'
import { queryClient, sessionKey } from './queryClient'

/**
 * Reads the session from GET /api/auth/me (the worker's session cookie).
 * "Not signed in" is a normal answer, not a failure — everything else
 * (API down, 500, ...) still throws so the UI can show it.
 */
async function fetchSession(): Promise<ApiUser | null> {
	try {
		const { data } = await apiFetch<ApiEnvelope<ApiUser>>('/auth/me')
		return data ?? null
	} catch (error) {
		if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
			return null
		}
		throw error
	}
}

export const sessionQueryOptions = {
	queryKey: sessionKey,
	queryFn: fetchSession,
	// Long enough that navigating doesn't hammer the API, short enough
	// that an expired session is noticed quickly.
	staleTime: 60_000,
}

/** beforeLoad guard: anonymous visitors go to the sign-in screen. */
export async function requireSession(): Promise<void> {
	const user = await queryClient.ensureQueryData(sessionQueryOptions)
	if (!user) throw redirect({ to: '/signin' })
}

/** beforeLoad guard: admins only (programme management screens). */
export async function requireAdmin(): Promise<void> {
	await requireSession()
	const user = queryClient.getQueryData<ApiUser | null>(sessionKey)
	if (!user?.isSuper) throw redirect({ to: '/' })
}

/**
 * POST /api/auth, then prime the session cache with the fresh user.
 * @throws {ApiError} with the worker's own sign-in message.
 */
export async function signIn(email: string, password: string): Promise<ApiUser> {
	await apiFetch('/auth', {
		method: 'POST',
		body: JSON.stringify({ email, password }),
	})

	// Drop whatever we had, then read the session the cookie now holds.
	queryClient.removeQueries({ queryKey: sessionKey })
	const user = await queryClient.fetchQuery({ ...sessionQueryOptions, staleTime: 0 })
	if (!user) {
		throw new ApiError('Your sign-in did not start a session. Please try again.', 500)
	}
	return user
}
