import { getChecklist, itemKey, titleCase, SUB_UNIT_LABELS } from '../../lib/checklist'
import type { SubUnit } from '../../../shared/types'

interface ReportCardProps {
  subUnit: SubUnit
  submittedBy: string
  /** Programme title — only needed when the card isn't already inside a programme group. */
  programmeTitle?: string
  /** "27 Dec" — same rule as `programmeTitle`. */
  dateLabel?: string
  /** itemKey → met? Only answered items are shown. */
  results: Record<string, boolean>
  expanded: boolean
  onToggle: () => void
}

/**
 * One sub-unit's report on the dashboard. Collapsed it summarises the
 * not-met count; expanded it lists every answered checklist item.
 */
export function ReportCard({
  subUnit,
  submittedBy,
  programmeTitle,
  dateLabel,
  results,
  expanded,
  onToggle,
}: ReportCardProps) {
  const answered = getChecklist(subUnit).filter(
    (item) => item.input_type === 'checkbox' && itemKey(item) in results,
  )
  const notMet = answered.filter((item) => results[itemKey(item)] === false).length

  const meta = [
    submittedBy,
    programmeTitle && dateLabel ? `${programmeTitle}, ${dateLabel}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 p-6">
        <div>
          <h3 className="text-lg font-bold text-ink">{SUB_UNIT_LABELS[subUnit]}</h3>
          <p className="mt-1 text-[15px] text-muted">{meta}</p>
        </div>

        <div className="flex shrink-0 items-center gap-5">
          {answered.length > 0 && notMet === 0 ? (
            <span className="rounded-full bg-lavender px-3 py-1.5 text-sm font-semibold text-brand-700">
              All good
            </span>
          ) : notMet > 0 ? (
            <span className="rounded-full bg-danger-bg px-3 py-1.5 text-sm font-semibold text-danger">
              {notMet} not met
            </span>
          ) : null}

          <button
            type="button"
            onClick={onToggle}
            className="cursor-pointer font-semibold text-brand-700 hover:text-brand-800"
          >
            {expanded ? 'Hide' : 'View report'}
          </button>
        </div>
      </div>

      {expanded && (
        <ul className="border-t border-line px-6">
          {answered.map((item) => {
            const met = results[itemKey(item)] === true
            return (
              <li
                key={itemKey(item)}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 last:border-b-0"
              >
                <span className="text-[17px] text-ink">{titleCase(item.name)}</span>
                {met ? (
                  <span className="font-semibold text-success">✓ Met</span>
                ) : (
                  <span className="font-semibold text-danger">X Not met</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}
