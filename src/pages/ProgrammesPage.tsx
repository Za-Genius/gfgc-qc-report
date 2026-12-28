import { Link } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeListItem } from '../components/programmes/ProgrammeListItem'
import { buttonClass } from '../components/ui/buttonStyles'
import { Card } from '../components/ui/Card'
import { listProgrammes } from '../lib/sample-data'

/** Admin-only list of programmes with report counts. */
export function ProgrammesPage() {
  const programmes = listProgrammes().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <PageContainer size="wide">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-ink">Programmes</h1>
        <Link to="/programmes/new" className={buttonClass('primary', 'px-6 py-3.5')}>
          Create programme
        </Link>
      </div>

      <Card className="mt-8 overflow-hidden">
        {programmes.map((programme) => (
          <ProgrammeListItem key={programme.id} programme={programme} />
        ))}
        {programmes.length === 0 && (
          <p className="p-6 text-muted">No programmes yet.</p>
        )}
      </Card>

      <p className="mt-4 text-muted">Sample data. Only admins see this page.</p>
    </PageContainer>
  )
}
