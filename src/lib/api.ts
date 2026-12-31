/**
 * Thin fetch layer over the Hono worker.
 *
 * Every worker response is JSON shaped `{ message, data? }` and the
 * messages are written for humans, so failures surface the worker's own
 * wording and only fall back to a generic line when the body has none
 * (network blips, proxies, an HTML error page, ...).
 */

/** Any non-2xx answer from the worker, or a request that never reached it. */
export class ApiError extends Error {
	readonly status: number

	constructor(message: string, status: number) {
		super(message)
		this.name = 'ApiError'
		this.status = status
	}
}

type UnauthorizedListener = () => void

const unauthorizedListeners = new Set<UnauthorizedListener>()

/**
 * Subscribe to "the API just told us the session is gone". Used to drop
 * the cached session so the route guards bounce to /signin.
 * Returns an unsubscribe function.
 */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
	unauthorizedListeners.add(listener)
	return () => unauthorizedListeners.delete(listener)
}

const STATUS_MESSAGES: Record<number, string> = {
	400: 'The request was not accepted. Check the details and try again.',
	401: 'Your session has expired. Please sign in again.',
	403: 'You are not allowed to perform this action.',
	404: 'We could not find what you were looking for.',
	409: 'This conflicts with something that already exists.',
	413: 'The request was too large.',
	422: 'Some of the details sent were invalid.',
	429: 'Too many attempts. Please wait a moment and try again.',
	500: 'Something went wrong on the server. Please try again.',
	502: 'The server is unreachable right now. Please try again.',
	503: 'The service is temporarily unavailable. Please try again.',
	504: 'The server took too long to respond. Please try again.',
}

const NETWORK_MESSAGE = 'Unable to reach the server. Check your connection and try again.'

interface ApiBody {
	message?: unknown
	data?: unknown
	error?: unknown
}

/**
 * `@hono/zod-validator` answers `{ success: false, error: { message } }`
 * where `message` is a JSON dump of Zod issues. Turn the first issue into
 * one readable line ("date: Invalid input: expected string").
 */
function readValidationMessage(payload: ApiBody | null): string | null {
	const error = payload?.error
	if (!error || typeof error !== 'object') return null
	const raw = (error as { message?: unknown }).message
	if (typeof raw !== 'string' || !raw.trim()) return null

	try {
		const issues = JSON.parse(raw) as Array<{ path?: unknown; message?: unknown }>
		if (Array.isArray(issues) && issues.length > 0) {
			const first = issues[0] ?? {}
			const path = Array.isArray(first.path) && first.path.length > 0 ? `${first.path.join('.')}: ` : ''
			return `${path}${typeof first.message === 'string' ? first.message : 'Invalid value'}`
		}
	} catch {
		// Not a Zod dump — show whatever came back.
	}
	return raw
}

/**
 * GET/POST/... `/api${path}` with the session cookie attached.
 *
 * @throws {ApiError} carrying the worker's `message` on any failure.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
	const { headers, body, ...rest } = init

	const requestHeaders = new Headers(headers)
	if (body !== undefined && !requestHeaders.has('Content-Type')) {
		requestHeaders.set('Content-Type', 'application/json')
	}

	let response: Response
	try {
		response = await fetch(`/api${path}`, {
			credentials: 'include',
			...rest,
			headers: requestHeaders,
			body,
		})
	} catch {
		throw new ApiError(NETWORK_MESSAGE, 0)
	}

	let payload: ApiBody | null = null
	try {
		const text = await response.text()
		payload = text ? (JSON.parse(text) as ApiBody) : null
	} catch {
		payload = null
	}

	if (!response.ok) {
		if (response.status === 401) {
			for (const listener of unauthorizedListeners) listener()
		}
		const message =
			typeof payload?.message === 'string' && payload.message.trim()
				? payload.message
				: (readValidationMessage(payload) ??
					STATUS_MESSAGES[response.status] ??
					`The request failed (status ${response.status}).`)
		throw new ApiError(message, response.status)
	}

	return payload as T
}

/** Human-readable message for anything thrown by the API layer. */
export function errorMessage(error: unknown): string {
	if (error instanceof ApiError) return error.message
	if (error instanceof Error && error.message) return error.message
	return 'Something went wrong. Please try again.'
}
