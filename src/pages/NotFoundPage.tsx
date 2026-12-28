import { Link } from '@tanstack/react-router'
import { buttonClass } from '../components/ui/buttonStyles'

/** Rendered by the router when no route matches the URL. */
export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page px-4 text-center">
      <p className="text-sm font-semibold tracking-widest text-brand-700 uppercase">
        404
      </p>
      <h1 className="text-4xl font-bold text-ink">Page not found</h1>
      <p className="text-muted">The page you’re looking for doesn’t exist.</p>
      <Link to="/" className={buttonClass('primary', 'mt-2 px-6 py-3.5')}>
        Back to dashboard
      </Link>
    </div>
  )
}
