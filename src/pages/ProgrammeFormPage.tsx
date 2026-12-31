import { Link, useRouter } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeForm } from '../components/programmes/ProgrammeForm'
import { Alert } from '../components/ui/Alert'
import { errorMessage } from '../lib/api'
import { useCreateProgramme } from '../lib/queries'
import { parseProgrammeSchedule } from '../lib/schedule'
import type { ProgrammeFormValues } from '../lib/types'

/** /programmes/new — create a programme. */
export function ProgrammeFormPage() {
  const router = useRouter()
  const createProgramme = useCreateProgramme()

  async function handleSubmit(values: ProgrammeFormValues) {
    // The schedule arrives as free text ("8:00 Opening prayer" lines) and
    // is read by the same parser the form's schema validates with, so by
    // here it parses; the API stores the segments it produced.
    const { segments } = parseProgrammeSchedule(values.schedule)
    createProgramme.reset()

    try {
      await createProgramme.mutateAsync({
        title: values.title.trim(),
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
        programmeSchedule: segments,
      })
      void router.navigate({ to: '/programmes' })
    } catch {
      // Rendered below from `createProgramme.error`.
    }
  }

  return (
    <PageContainer size="form">
      <Link
        to="/programmes"
        className="font-medium text-brand-700 underline hover:text-brand-800"
      >
        Back to programmes
      </Link>

      <h1 className="mt-6 text-4xl font-bold text-ink">Create programme</h1>

      {createProgramme.isError && (
        <div className="mt-6">
          <Alert>{errorMessage(createProgramme.error)}</Alert>
        </div>
      )}

      <div className="mt-8">
        <ProgrammeForm
          submitLabel={createProgramme.isPending ? 'Creating…' : 'Create programme'}
          disabled={createProgramme.isPending}
          onSubmit={handleSubmit}
        />
      </div>
    </PageContainer>
  )
}
