import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ChecklistSection } from '../components/report/ChecklistSection'
import { SubUnitPicker } from '../components/report/SubUnitPicker'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Select } from '../components/ui/Select'
import { getSession } from '../lib/auth'
import { getChecklist, getChecklistSections, itemKey } from '../lib/checklist'
import { formatShortDate } from '../lib/format'
import { getDefaultProgramme, listProgrammes, submitReport } from '../lib/sample-data'
import type { SubUnit } from '../../shared/types'

/**
 * /submit — fill in the checklist for one sub-unit.
 * Fully responsive: the layout collapses to the phone mock-up
 * ("Submit report on phone.png") on narrow screens.
 */
export function SubmitReportPage() {
  const router = useRouter()
  const programmes = listProgrammes().sort((a, b) => b.date.localeCompare(a.date))

  const [programmeId, setProgrammeId] = useState(() => getDefaultProgramme()?.id ?? 0)
  const [subUnit, setSubUnit] = useState<SubUnit>('facility_inspection_and_sanitation')
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})

  const sections = getChecklistSections(subUnit)

  function handleSubmit() {
    if (!programmeId) return
    const results: Record<string, boolean> = {}
    for (const item of getChecklist(subUnit)) {
      if (item.input_type !== 'checkbox') continue
      const answer = answers[itemKey(item)]
      if (answer !== undefined) results[itemKey(item)] = answer
    }
    // TODO(api): POST /report then invalidate the dashboard query.
    submitReport({
      programmeId,
      subUnit,
      submittedBy: getSession()?.name ?? 'Member',
      results,
    })
    void router.navigate({ to: '/' })
  }

  return (
    <PageContainer size="narrow">
      <h1 className="text-3xl font-bold text-ink md:text-4xl">Submit a report</h1>

      <div className="mt-6">
        <Field label="Programme" htmlFor="report-programme">
          <Select
            id="report-programme"
            value={programmeId}
            onChange={(e) => setProgrammeId(Number(e.target.value))}
          >
            {programmes.map((programme) => (
              <option key={programme.id} value={programme.id}>
                {programme.title} · {formatShortDate(programme.date)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="mt-5">
        <SubUnitPicker value={subUnit} onChange={setSubUnit} />
      </div>

      <div className="mt-6 space-y-6">
        {sections.map((group) => (
          <ChecklistSection
            key={group.section}
            group={group}
            answers={answers}
            onAnswer={(key, checked) => setAnswers((prev) => ({ ...prev, [key]: checked }))}
            texts={texts}
            onText={(key, value) => setTexts((prev) => ({ ...prev, [key]: value }))}
            notes={notes}
            onNote={(key, value) => setNotes((prev) => ({ ...prev, [key]: value }))}
          />
        ))}
      </div>

      <Button
        extraClassName="mt-6 w-full rounded-md py-3.5"
        onClick={handleSubmit}
      >
        Submit report
      </Button>
    </PageContainer>
  )
}
