import { createFileRoute } from '@tanstack/react-router'
import { SubmitReportPage } from '../../pages/SubmitReportPage'
import { SUB_UNITS, type SubUnit } from '../../../shared/types'

export interface SubmitSearch {
  /** Which checklist is on screen — in the URL so a refresh keeps it. */
  subUnit?: SubUnit
}

export const Route = createFileRoute('/_app/submit')({
  validateSearch: (raw): SubmitSearch =>
    typeof raw.subUnit === 'string' && (SUB_UNITS as readonly string[]).includes(raw.subUnit)
      ? { subUnit: raw.subUnit as SubUnit }
      : {},
  component: SubmitReportPage,
})
