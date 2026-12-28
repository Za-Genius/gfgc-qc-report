import type { SubUnit } from '../../shared/types'

/** A church programme (service) that reports are filed against. */
export interface Programme {
  id: number
  title: string
  /** ISO date, YYYY-MM-DD */
  date: string
  /** 24h clock, HH:MM — null when not supplied */
  startTime: string | null
  endTime: string | null
  schedule: string | null
  reportCount: number
}

/** Draft values handled by the create/edit programme form. */
export interface ProgrammeFormValues {
  title: string
  date: string
  startTime: string
  endTime: string
  schedule: string
}

/**
 * A submitted sub-unit report used by the dashboard.
 * `results` maps a checklist item name to whether the standard was met.
 * Items without an entry were left unanswered and are not summarised.
 */
export interface SubmittedReport {
  id: number
  programmeId: number
  programmeTitle: string
  /** ISO date of the programme the report belongs to */
  programmeDate: string
  subUnit: SubUnit
  submittedBy: string
  results: Record<string, boolean>
}

/** Signed-in user session (mocked until the auth API lands). */
export interface Session {
  email: string
  name: string
  isAdmin: boolean
}
