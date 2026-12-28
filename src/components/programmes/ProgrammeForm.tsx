import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '../ui/Button'
import { buttonClass } from '../ui/buttonStyles'
import { Card } from '../ui/Card'
import { Field } from '../ui/Field'
import { Input } from '../ui/Input'
import { TextArea } from '../ui/TextArea'
import type { ProgrammeFormValues } from '../../lib/types'

const SCHEDULE_PLACEHOLDER = '8:00 Opening prayer\n8:15 Praise and worship\n9:00 Sermon'

interface ProgrammeFormProps {
  initial?: Partial<ProgrammeFormValues>
  submitLabel: string
  onSubmit: (values: ProgrammeFormValues) => void
}

/** Create/edit programme form (shared by both routes). */
export function ProgrammeForm({ initial, submitLabel, onSubmit }: ProgrammeFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [date, setDate] = useState(initial?.date ?? '')
  const [startTime, setStartTime] = useState(initial?.startTime ?? '')
  const [endTime, setEndTime] = useState(initial?.endTime ?? '')
  const [schedule, setSchedule] = useState(initial?.schedule ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ title, date, startTime, endTime, schedule })
  }

  return (
    <Card className="p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="Title" htmlFor="programme-title">
          <Input
            id="programme-title"
            placeholder="e.g. Testimony Sunday"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </Field>

        <Field label="Date" htmlFor="programme-date">
          <Input
            id="programme-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Start time (optional)" htmlFor="programme-start">
            <Input
              id="programme-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </Field>
          <Field label="End time (optional)" htmlFor="programme-end">
            <Input
              id="programme-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </Field>
        </div>

        <Field label="Programme schedule (optional)" htmlFor="programme-schedule">
          <TextArea
            id="programme-schedule"
            sizeClassName="min-h-[230px]"
            placeholder={SCHEDULE_PLACEHOLDER}
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
          />
        </Field>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Link to="/programmes" className={buttonClass('outline', 'h-13 px-6 py-3.5')}>
            Cancel
          </Link>
          <Button type="submit" extraClassName="px-6 py-3.5">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  )
}
