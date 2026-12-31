import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { persistReducer, persistStore } from 'redux-persist'
import reportDraftReducer from './reportDraft'
import { persistStorage } from './storage'

const rootReducer = combineReducers({
	reportDraft: reportDraftReducer,
})

/**
 * Everything under `whitelist` is written to localStorage; anything added
 * later stays in memory unless it is listed here.
 */
const persistedReducer = persistReducer(
	{
		key: 'gfgc',
		storage: persistStorage,
		whitelist: ['reportDraft'],
	},
	rootReducer,
)

export const store = configureStore({
	reducer: persistedReducer,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			// redux-persist's own actions carry register/rehydrate
			// callbacks; they are internal to the library.
			serializableCheck: {
				ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
			},
		}),
})

/**
 * Starts rehydration. `main.tsx` waits for it with `<PersistGate>` so
 * pages never mount against an empty draft.
 */
export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
