import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createRouter, RouterProvider } from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'
import './index.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { queryClient } from './lib/queryClient'
import { persistor, store } from './store'

const router = createRouter({
	routeTree,
})

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}

function App() {
	return (
		<Provider store={store}>
			{/* Nothing renders until localStorage has been rehydrated, so a
			    restored draft is in place before any form mounts. */}
			<PersistGate persistor={persistor} loading={null}>
				<QueryClientProvider client={queryClient}>
					<RouterProvider router={router} />
					{import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
				</QueryClientProvider>
			</PersistGate>
		</Provider>
	)
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
)
