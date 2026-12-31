import type { Segment } from '../../shared/parseSchedule'
import type { ReportItem, SubUnit } from '../../shared/types'

/** Shape of every worker success body: `{ message, data }`. */
export interface ApiEnvelope<T> {
	message: string
	data: T
}

/** The signed-in user, as returned by GET /api/auth/me. */
export interface ApiUser {
	id: number
	name: string
	email: string
	isSuper: boolean
}

/** A row of the `programmes` table. */
export interface ApiProgramme {
	id: number
	title: string
	/** ISO date, YYYY-MM-DD */
	date: string
	/** 24h clock, HH:MM — null when not supplied */
	startTime: string | null
	endTime: string | null
	createdBy: number
	programmeSchedule: Segment[] | null
	createdAt: string
	updatedAt: string
}

/** A row of the `reports` table. */
export interface ApiReport {
	id: number
	userId: number
	programmeId: number
	subUnit: SubUnit
	/** The submitted checklist, in form shape. */
	reportData: ReportItem[]
	createdAt: string
	updatedAt: string
}

/** A report joined with the name of the member who submitted it. */
export interface SubmittedReport extends ApiReport {
	submittedBy: string
}

/** One programme and every report filed against it (GET /api/report). */
export interface ReportGroup {
	programme: ApiProgramme
	reports: SubmittedReport[]
}

/** Body of POST /api/programme. */
export interface CreateProgrammeInput {
	title: string
	date: string
	startTime: string
	endTime: string
	programmeSchedule: Segment[]
}

/** Body of POST /api/report/:progId. */
export interface CreateReportInput {
	subUnit: SubUnit
	reportData: ReportItem[]
}
