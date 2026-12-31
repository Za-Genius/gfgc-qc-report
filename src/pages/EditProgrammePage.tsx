import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ProgrammeForm } from '../components/programmes/ProgrammeForm'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { errorMessage } from '../lib/api'
import { useProgrammes } from '../lib/queries'
import { formatProgrammeSchedule } from '../lib/schedule'

/** Shown on save until the worker grows a PUT /api/programme/:id. */
const NO_UPDATE_ENDPOINT =
  'Your changes were not saved: the API has no update endpoint yet, so nothing was written.'

/** /programmes/$programmeId/edit — edit an existing programme. */
export function EditProgrammePage() {
  const { programmeId } = useParams({ from: '/_app/programmes/$programmeId/edit' })
  const programmesQuery = useProgrammes()

  const [saveNotice, setSaveNotice] = useState<string | null>(null)

  // The form's own schema has already read the free-text schedule by the
  // time this runs, so there is nothing left to check here.
  function handleSubmit() {
    setSaveNotice(NO_UPDATE_ENDPOINT)
  }

  const backLink = (
    <Link
      to="/programmes"
      className="font-medium text-brand-700 underline hover:text-brand-800"
    >
      Back to programmes
    </Link>
  )

  if (programmesQuery.isLoading) {
    return (
      <PageContainer size="form">
        {backLink}
        <p className="mt-6 text-muted">Loading programme…</p>
      </PageContainer>
    )
  }

  if (programmesQuery.isError) {
    return (
      <PageContainer size="form">
        {backLink}
        <div className="mt-6 space-y-4">
          <Alert>{errorMessage(programmesQuery.error)}</Alert>
          <Button variant="outline" onClick={() => void programmesQuery.refetch()}>
            Try again
          </Button>
        </div>
      </PageContainer>
    )
  }

  const programme = programmesQuery.data?.find((item) => item.id === Number(programmeId))

  if (!programme) {
    return (
      <PageContainer size="form">
        {backLink}
        <div className="mt-6">
          <Alert tone="info">
            We could not find that programme — it may have been removed, or it is older than
            the most recent programmes the API returns.
          </Alert>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer size="form">
      {backLink}

      <h1 className="mt-6 text-4xl font-bold text-ink">Edit programme</h1>

      {saveNotice && (
        <div className="mt-6">
          <Alert>{saveNotice}</Alert>
        </div>
      )}

      <div className="mt-8">
        <ProgrammeForm
          key={programme.id}
          initial={{
            title: programme.title,
            date: programme.date,
            startTime: programme.startTime ?? '',
            endTime: programme.endTime ?? '',
            schedule: programme.programmeSchedule
              ? formatProgrammeSchedule(programme.programmeSchedule)
              : '',
          }}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
        />
      </div>
    </PageContainer>
  )
}
