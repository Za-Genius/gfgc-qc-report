import { Link, useRouter } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeForm } from '../components/programmes/ProgrammeForm'
import { createProgramme } from '../lib/sample-data'

/** /programmes/new — create a programme. */
export function ProgrammeFormPage() {
  const router = useRouter()

  return (
    <PageContainer size="form">
      <Link
        to="/programmes"
        className="font-medium text-brand-700 underline hover:text-brand-800"
      >
        Back to programmes
      </Link>

      <h1 className="mt-6 text-4xl font-bold text-ink">Create programme</h1>

      <div className="mt-8">
        <ProgrammeForm
          submitLabel="Create programme"
          onSubmit={(values) => {
            // TODO(api): POST /programme then refetch the list.
            createProgramme(values)
            void router.navigate({ to: '/programmes' })
          }}
        />
      </div>
    </PageContainer>
  )
}
