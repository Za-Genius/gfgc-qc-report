import { createFileRoute } from '@tanstack/react-router'
import { weekRange } from '../../lib/format'
import { DashboardPage } from '../../pages/DashboardPage'

export interface DashboardSearch {
  /** ISO date bounds for the report window, defaulting to this week */
  from?: string
  to?: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export const Route = createFileRoute('/_app/')({
  validateSearch: (raw): DashboardSearch => {
    const defaults = weekRange()
    return {
      from: typeof raw.from === 'string' && ISO_DATE.test(raw.from) ? raw.from : defaults.from,
      to: typeof raw.to === 'string' && ISO_DATE.test(raw.to) ? raw.to : defaults.to,
    }
  },
  component: DashboardPage,
})
