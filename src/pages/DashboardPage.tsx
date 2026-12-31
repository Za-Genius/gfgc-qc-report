import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ReportCard } from '../components/dashboard/ReportCard'
import { StatCard } from '../components/dashboard/StatCard'
import { WaitingOnCard } from '../components/dashboard/WaitingOnCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { errorMessage } from '../lib/api'
import { SUB_UNITS, SUB_UNIT_LABELS } from '../lib/checklist'
import { formatLongDate, formatShortDate, formatTimeRange, weekRange } from '../lib/format'
import { useReportRange } from '../lib/queries'
import { reportResults } from '../lib/reports'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * "This week's reports" — reports grouped by the programme they belong
 * to, filtered by the *programme's* date (the range lives in the URL).
 */
export function DashboardPage() {
  const navigate = useNavigate()
  const defaults = weekRange()
  const search = useSearch({ from: '/_app/' })
  const from = search.from && ISO_DATE.test(search.from) ? search.from : defaults.from
  const to = search.to && ISO_DATE.test(search.to) ? search.to : defaults.to

  const groupsQuery = useReportRange(from, to)
  const groups = groupsQuery.data ?? []
  const cards = groups.flatMap((group) =>
    group.reports.map((report) => ({ report, programme: group.programme })),
  )

  const reportedUnits = new Set(cards.map(({ report }) => report.subUnit))
  const waiting = SUB_UNITS.filter((unit) => !reportedUnits.has(unit)).map(
    (unit) => SUB_UNIT_LABELS[unit],
  )

  // undefined = follow the default (first report open), null = collapsed.
  const [expandedKey, setExpandedKey] = useState<string | null | undefined>(undefined)
  const firstKey = cards[0] ? String(cards[0].report.id) : null
  const activeKey = expandedKey === undefined ? firstKey : expandedKey

  function toggle(key: string) {
    setExpandedKey(activeKey === key ? null : key)
  }

  function updateRange(next: { from?: string; to?: string }) {
    void navigate({
      to: '/',
      search: { ...search, from: next.from ?? from, to: next.to ?? to },
      replace: true,
    })
  }

  const visibleGroups = groups.filter((group) => group.reports.length > 0)

  return (
    <PageContainer size="wide">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-ink">This week’s reports</h1>
          <p className="mt-2 text-[17px] text-muted">
            {formatLongDate(from)} to {formatLongDate(to)} · by programme date
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="range-from"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              From
            </label>
            <div className="w-[175px] sm:w-[195px]">
              <Input
                id="range-from"
                type="date"
                sizeClassName="h-14 px-3"
                value={from}
                onChange={(e) => updateRange({ from: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="range-to"
              className="mb-1.5 block text-sm font-semibold text-ink"
            >
              To
            </label>
            <div className="w-[175px] sm:w-[195px]">
              <Input
                id="range-to"
                type="date"
                sizeClassName="h-14 px-3"
                value={to}
                onChange={(e) => updateRange({ to: e.target.value })}
              />
            </div>
          </div>
          <Button
            variant="outline"
            extraClassName="h-14 px-6 text-center leading-tight"
            onClick={() => window.print()}
          >
            Print full report
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <StatCard label="Reports received" value={cards.length} />
        <StatCard
          label="Sub-units reported"
          value={`${reportedUnits.size} of ${SUB_UNITS.length}`}
        />
      </div>

      <div className="mt-6">
        <WaitingOnCard units={waiting} />
      </div>

      {groupsQuery.isError && (
        <div className="mt-6 space-y-4">
          <Alert>{errorMessage(groupsQuery.error)}</Alert>
          <Button variant="outline" onClick={() => void groupsQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {groupsQuery.isLoading && (
        <p className="mt-6 rounded-xl border border-line bg-white p-6 text-muted">
          Loading reports…
        </p>
      )}

      <div className="mt-6 space-y-8">
        {visibleGroups.map((group) => {
          const timeRange = formatTimeRange(
            group.programme.startTime,
            group.programme.endTime,
          )
          return (
            <section key={group.programme.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-xl font-bold text-ink">{group.programme.title}</h2>
                <p className="text-[15px] text-muted">
                  {formatShortDate(group.programme.date)}
                  {timeRange ? ` · ${timeRange}` : ''}
                </p>
              </div>

              <div className="mt-3 space-y-4">
                {group.reports.map((report) => {
                  const key = String(report.id)
                  return (
                    <ReportCard
                      key={key}
                      subUnit={report.subUnit}
                      submittedBy={report.submittedBy}
                      results={reportResults(report)}
                      expanded={activeKey === key}
                      onToggle={() => toggle(key)}
                    />
                  )
                })}
              </div>
            </section>
          )
        })}

        {cards.length === 0 && !groupsQuery.isLoading && !groupsQuery.isError && (
          <p className="rounded-xl border border-line bg-white p-6 text-muted">
            No reports fall inside this date range yet.
          </p>
        )}
      </div>
    </PageContainer>
  )
}
