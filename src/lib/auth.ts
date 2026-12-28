import { redirect } from '@tanstack/react-router'
import type { Session } from './types'

const STORAGE_KEY = 'gfgc-qc-session'

/**
 * Mock session store.
 *
 * TODO(api): replace with real auth — POST /api/auth/login returning a
 * session cookie, then read the session from a router context loader.
 * Until then any email/password signs the user in as an admin so the
 * full set of screens is walkable.
 */
export function getSession(): Session | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		if (!raw) return null
		return JSON.parse(raw) as Session
	} catch {
		return null
	}
}

export function signIn(email: string): Session {
	const handle = email.split('@')[0] ?? 'member'
	const session: Session = {
		email,
		name: handle.charAt(0).toUpperCase() + handle.slice(1),
		isAdmin: true,
	}
	localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
	return session
}

export function signOut(): void {
	localStorage.removeItem(STORAGE_KEY)
}

/** beforeLoad guard: send anonymous visitors to the sign-in screen. */
export function requireSession(): void {
	if (!getSession()) {
		throw redirect({ to: '/signin' })
	}
}

/** beforeLoad guard: admins only (programme management screens). */
export function requireAdmin(): void {
	const session = getSession()
	if (!session) {
		throw redirect({ to: '/signin' })
	}
	if (!session.isAdmin) {
		throw redirect({ to: '/' })
	}
}
