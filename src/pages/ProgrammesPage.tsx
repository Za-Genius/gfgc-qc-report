import { Link } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeListItem } from '../components/programmes/ProgrammeListItem'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { buttonClass } from '../components/ui/buttonStyles'
import { Card } from '../components/ui/Card'
import { errorMessage } from '../lib/api'
import { useProgrammes, useReportRange } from '../lib/queries'

/** Admin-only list of programmes with report counts. */
export function ProgrammesPage() {
  const programmesQuery = useProgrammes()
  const programmes = [...(programmesQuery.data ?? [])].sort((a, b) =>
    b.date.localeCompare(a.date),
  )

  // Report counts come from the grouped reports endpoint, spanning the
  // programmes currently on screen (earliest → latest).
  const from = programmes.at(-1)?.date ?? ''
  const to = programmes[0]?.date ?? ''
  const countsQuery = useReportRange(from, to)
  const counts = new Map(
    (countsQuery.data ?? []).map((group) => [group.programme.id, group.reports.length]),
  )
  const countsLoading = programmes.length > 0 && countsQuery.isLoading

  return (
    <PageContainer size="wide">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-ink">Programmes</h1>
        <Link to="/programmes/new" className={buttonClass('primary', 'px-6 py-3.5')}>
          Create programme
        </Link>
      </div>

      {programmesQuery.isError && (
        <div className="mt-8 space-y-4">
          <Alert>{errorMessage(programmesQuery.error)}</Alert>
          <Button variant="outline" onClick={() => void programmesQuery.refetch()}>
            Try again
          </Button>
        </div>
      )}

      {programmesQuery.isLoading && (
        <p className="mt-8 rounded-xl border border-line bg-white p-6 text-muted">
          Loading programmes…
        </p>
      )}

      {!programmesQuery.isLoading && !programmesQuery.isError && (
        <Card className="mt-8 overflow-hidden">
          {programmes.map((programme) => (
            <ProgrammeListItem
              key={programme.id}
              programme={programme}
              reportCount={countsLoading ? null : (counts.get(programme.id) ?? 0)}
            />
          ))}
          {programmes.length === 0 && (
            <p className="p-6 text-muted">No programmes yet.</p>
          )}
        </Card>
      )}

      <p className="mt-4 text-muted">Only admins see this page.</p>
    </PageContainer>
  )
}
