import { createFileRoute } from '@tanstack/react-router'
import { AppShell } from '../components/layout/AppShell'
import { requireSession } from '../lib/auth'

/**
 * Pathless layout for every signed-in screen: app header + page content.
 * Anonymous visitors are redirected to /signin by beforeLoad.
 *
 * Search params (all optional): `from`/`to` bound the dashboard's date
 * range, `progId` filters the dashboard down to one programme's reports.
 */
export const Route = createFileRoute('/_app')({
  beforeLoad: requireSession,
  component: AppShell,
  validateSearch: (search: Record<string, unknown>): {
    from?: string
    to?: string
    progId?: string
  } => ({
    from: typeof search.from === 'string' ? search.from : undefined,
    to: typeof search.to === 'string' ? search.to : undefined,
    progId: typeof search.progId === 'string' ? search.progId : undefined,
  }),
})
