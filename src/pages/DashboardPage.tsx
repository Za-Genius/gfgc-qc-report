import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ReportCard } from '../components/dashboard/ReportCard'
import { StatCard } from '../components/dashboard/StatCard'
import { WaitingOnCard } from '../components/dashboard/WaitingOnCard'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { SUB_UNITS, SUB_UNIT_LABELS } from '../lib/checklist'
import { formatDayMonth, formatLongDate, weekRange } from '../lib/format'
import { listReports } from '../lib/sample-data'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** "This week's reports" — date range lives in the URL search params. */
export function DashboardPage() {
  const navigate = useNavigate()
  const defaults = weekRange()
  const search = useSearch({ from: '/_app/' })
  const from = search.from && ISO_DATE.test(search.from) ? search.from : defaults.from
  const to = search.to && ISO_DATE.test(search.to) ? search.to : defaults.to

  const reports = listReports().filter(
    (report) => report.programmeDate >= from && report.programmeDate <= to,
  )
  const reportedUnits = new Set(reports.map((report) => report.subUnit))
  const waiting = SUB_UNITS.filter((unit) => !reportedUnits.has(unit)).map(
    (unit) => SUB_UNIT_LABELS[unit],
  )

  const [expandedKey, setExpandedKey] = useState<string | null>(
    reports[0] ? cardKey(reports[0].subUnit, reports[0].programmeId) : null,
  )

  function updateRange(next: { from?: string; to?: string }) {
    void navigate({
      to: '/',
      search: { ...search, from: next.from ?? from, to: next.to ?? to },
      replace: true,
    })
  }

  return (
    <PageContainer size="wide">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-ink">This week’s reports</h1>
          <p className="mt-2 text-[17px] text-muted">
            {formatLongDate(from)} to {formatLongDate(to)} · sample data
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
        <StatCard label="Reports received" value={reports.length} />
        <StatCard
          label="Sub-units reported"
          value={`${reportedUnits.size} of ${SUB_UNITS.length}`}
        />
      </div>

      <div className="mt-6">
        <WaitingOnCard units={waiting} />
      </div>

      <div className="mt-6 space-y-4">
        {reports.map((report) => {
          const key = cardKey(report.subUnit, report.programmeId)
          return (
            <ReportCard
              key={key}
              subUnit={report.subUnit}
              submittedBy={report.submittedBy}
              programmeTitle={report.programmeTitle}
              dateLabel={formatDayMonth(report.programmeDate)}
              results={report.results}
              expanded={expandedKey === key}
              onToggle={() => setExpandedKey((current) => (current === key ? null : key))}
            />
          )
        })}
        {reports.length === 0 && (
          <p className="rounded-xl border border-line bg-white p-6 text-muted">
            No reports fall inside this date range yet.
          </p>
        )}
      </div>
    </PageContainer>
  )
}

function cardKey(subUnit: string, programmeId: number): string {
  return `${subUnit}-${programmeId}`
}
