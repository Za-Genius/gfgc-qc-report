/**
 * localStorage behind redux-persist's storage interface.
 *
 * redux-persist's own engine (`redux-persist/lib/storage`) resolves
 * `self.localStorage` once at import time and swaps in a no-op engine —
 * with a console error — when there is no DOM, which is exactly the world
 * our renderToString checks run in. This adapter looks the storage up on
 * every call instead, and degrades to "nothing stored" when there is no
 * DOM or the browser refuses storage (private mode, quota), so
 * persistence quietly turns off rather than misbehaving.
 */
export interface PersistStorageLike {
	getItem: (key: string) => Promise<string | null>
	setItem: (key: string, value: string) => Promise<void>
	removeItem: (key: string) => Promise<void>
}

function backing(): Storage | null {
	try {
		return typeof window === 'undefined' ? null : window.localStorage
	} catch {
		return null // storage blocked (private mode / site data disabled)
	}
}

export const persistStorage: PersistStorageLike = {
	getItem: (key) => Promise.resolve(backing()?.getItem(key) ?? null),
	setItem: (key, value) => {
		try {
			backing()?.setItem(key, value)
		} catch {
			// Quota exceeded or storage disabled — losing a draft is not
			// worth breaking the form over.
		}
		return Promise.resolve()
	},
	removeItem: (key) => {
		try {
			backing()?.removeItem(key)
		} catch {
			// See above.
		}
		return Promise.resolve()
	},
}
