import { useFormik } from 'formik'
import { toFormikValidationSchema } from 'zod-formik-adapter'
import { Link } from '@tanstack/react-router'
import { Button } from '../ui/Button'
import { buttonClass } from '../ui/buttonStyles'
import { Card } from '../ui/Card'
import { Field } from '../ui/Field'
import { Input } from '../ui/Input'
import { TextArea } from '../ui/TextArea'
import { fieldError } from '../../lib/form'
import { programmeSchema } from '../../lib/schemas'
import type { ProgrammeFormValues } from '../../lib/types'

const SCHEDULE_PLACEHOLDER = '8:00 Opening prayer\n8:15 Praise and worship\n9:00 Sermon'

interface ProgrammeFormProps {
  initial?: Partial<ProgrammeFormValues>
  submitLabel: string
  /** Locks the submit button while a request is in flight. */
  disabled?: boolean
  onSubmit: (values: ProgrammeFormValues) => void | Promise<void>
}

/**
 * Create/edit programme form (shared by both routes).
 *
 * Field state lives in Formik; `initial` is read once on mount, so the
 * edit page keys the component by programme id to start fresh.
 */
export function ProgrammeForm({ initial, submitLabel, disabled, onSubmit }: ProgrammeFormProps) {
  const formik = useFormik<ProgrammeFormValues>({
    initialValues: {
      title: '',
      date: '',
      startTime: '',
      endTime: '',
      schedule: '',
      ...initial,
    },
    onSubmit: async (values, helpers) => {
      try {
        await onSubmit(values)
      } finally {
        helpers.setSubmitting(false)
      }
    },
    validationSchema: toFormikValidationSchema(programmeSchema),
  })

  const errorFor = (name: keyof ProgrammeFormValues) =>
    fieldError(name, formik.touched, formik.errors)

  return (
    <Card className="p-6 md:p-8">
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-6">
        <Field label="Title" htmlFor="programme-title" error={errorFor('title')}>
          <Input
            id="programme-title"
            placeholder="e.g. Testimony Sunday"
            required
            {...formik.getFieldProps('title')}
          />
        </Field>

        <Field label="Date" htmlFor="programme-date" error={errorFor('date')}>
          <Input id="programme-date" type="date" required {...formik.getFieldProps('date')} />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Start time (optional)" htmlFor="programme-start">
            <Input id="programme-start" type="time" {...formik.getFieldProps('startTime')} />
          </Field>
          <Field label="End time (optional)" htmlFor="programme-end">
            <Input id="programme-end" type="time" {...formik.getFieldProps('endTime')} />
          </Field>
        </div>

        <Field
          label="Programme schedule (optional)"
          htmlFor="programme-schedule"
          error={errorFor('schedule')}
        >
          <TextArea
            id="programme-schedule"
            sizeClassName="min-h-[230px]"
            placeholder={SCHEDULE_PLACEHOLDER}
            {...formik.getFieldProps('schedule')}
          />
        </Field>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Link to="/programmes" className={buttonClass('outline', 'h-13 px-6 py-3.5')}>
            Cancel
          </Link>
          <Button
            type="submit"
            disabled={disabled || formik.isSubmitting}
            extraClassName="px-6 py-3.5"
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  )
}
