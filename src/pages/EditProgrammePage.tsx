import { Link, useParams, useRouter } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeForm } from '../components/programmes/ProgrammeForm'
import { getProgramme, updateProgramme } from '../lib/sample-data'

/** /programmes/$programmeId/edit — edit an existing programme. */
export function EditProgrammePage() {
  const router = useRouter()
  const { programmeId } = useParams({ from: '/_app/programmes/$programmeId/edit' })
  const programme = getProgramme(Number(programmeId))

  // The route's beforeLoad redirects when the programme is missing;
  // this guard only satisfies TypeScript.
  if (!programme) return null

  return (
    <PageContainer size="form">
      <Link
        to="/programmes"
        className="font-medium text-brand-700 underline hover:text-brand-800"
      >
        Back to programmes
      </Link>

      <h1 className="mt-6 text-4xl font-bold text-ink">Edit programme</h1>

      <div className="mt-8">
        <ProgrammeForm
          initial={{
            title: programme.title,
            date: programme.date,
            startTime: programme.startTime ?? '',
            endTime: programme.endTime ?? '',
            schedule: programme.schedule ?? '',
          }}
          submitLabel="Save changes"
          onSubmit={(values) => {
            // TODO(api): PUT /programme/:id then refetch the list.
            updateProgramme(programme.id, values)
            void router.navigate({ to: '/programmes' })
          }}
        />
      </div>
    </PageContainer>
  )
}
