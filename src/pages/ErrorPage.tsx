import { buttonClass } from '../components/ui/buttonStyles'
import { errorMessage } from '../lib/api'

interface ErrorPageProps {
  error: unknown
  reset: () => void
}

/**
 * Root error boundary: catches API failures that happen outside a page
 * (session checks in `beforeLoad`, a dead worker, ...) and shows the
 * same message the rest of the app surfaces.
 */
export function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-ink">Something went wrong</h1>
        <p className="mt-3 text-[17px] text-muted">{errorMessage(error)}</p>
        <button type="button" onClick={reset} className={buttonClass('primary', 'mt-6 px-6 py-3.5')}>
          Try again
        </button>
      </div>
    </div>
  )
}
