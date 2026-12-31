import { Link } from '@tanstack/react-router'
import { formatShortDate, formatTimeRange } from '../../lib/format'
import type { ApiProgramme } from '../../lib/apiTypes'

interface ProgrammeListItemProps {
  programme: ApiProgramme
  /** null while the report counts are still loading. */
  reportCount: number | null
}

/** One row of the admin programme list. */
export function ProgrammeListItem({ programme, reportCount }: ProgrammeListItemProps) {
  return (
    <div className="grid grid-cols-1 gap-y-1.5 px-6 py-5 md:grid-cols-[1.5fr_1fr_1.3fr_0.9fr_auto] md:items-center md:gap-y-0 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-line">
      <span className="text-lg font-bold text-ink">{programme.title}</span>
      <span className="text-ink">{formatShortDate(programme.date)}</span>
      <span className="text-muted">
        {formatTimeRange(programme.startTime, programme.endTime) || '—'}
      </span>
      <span className="text-muted">
        {reportCount === null
          ? '…'
          : `${reportCount} report${reportCount === 1 ? '' : 's'}`}
      </span>
      <Link
        to="/programmes/$programmeId/edit"
        params={{ programmeId: String(programme.id) }}
        className="font-semibold text-brand-700 underline hover:text-brand-800 md:justify-self-end"
      >
        Edit
      </Link>
    </div>
  )
}
