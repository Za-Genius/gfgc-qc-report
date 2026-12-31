import { useEffect, useMemo, useRef } from 'react'
import { useFormik } from 'formik'
import { toFormikValidationSchema } from 'zod-formik-adapter'
import { useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ChecklistSection } from '../components/report/ChecklistSection'
import { SubUnitPicker } from '../components/report/SubUnitPicker'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Select } from '../components/ui/Select'
import { errorMessage } from '../lib/api'
import {
	ACTUAL_CLOSING_KEY,
	DATE_SUBMITTED_KEY,
	PROGRAMME_DATE_KEY,
	PROGRAMME_NAME_KEY,
	SCHEDULED_CLOSING_KEY,
	SERVICE_TIME_KEY,
	TOTAL_OVERRUN_KEY,
	getChecklist,
	getChecklistSections,
} from '../lib/checklist'
import {
	formatOverrun,
	formatShortDate,
	formatTimeRange,
	parseHhmm,
	toIsoDate,
} from '../lib/format'
import { fieldError, formLevelError } from '../lib/form'
import { useCreateReport, useProgrammes } from '../lib/queries'
import { buildReportData, pickDefaultProgramme } from '../lib/reports'
import { reportSchema } from '../lib/schemas'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { clearDraft, saveDraft } from '../store/reportDraft'
import type { SubUnit } from '../../shared/types'

/** Everything the checklist screen collects, owned by Formik. */
interface ReportFormValues {
	/** id of the programme being reported on (kept as a string: it comes from a <select>) */
	programmeId: string
	subUnit: SubUnit
	/** itemKey → met/not met */
	answers: Record<string, boolean>
	/** itemKey → free-text answer */
	texts: Record<string, string>
	/** itemKey → notes typed behind "Add notes" */
	notes: Record<string, string>
}

/** Checklist shown when the URL doesn't name one. */
const DEFAULT_SUB_UNIT: SubUnit = 'facility_inspection_and_sanitation'

export function SubmitReportPage() {
	const router = useRouter()
	const programmesQuery = useProgrammes()
	const programmes = useMemo(
		() => [...(programmesQuery.data ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
		[programmesQuery.data],
	)
	const createReport = useCreateReport()

	// Which checklist is on screen lives in the URL, so a refresh, a
	// shared link and the back button all keep it.
	const search = useSearch({ from: '/_app/submit' })
	const navigate = useNavigate()
	const subUnit = search.subUnit ?? DEFAULT_SUB_UNIT

	// A draft left behind by a previous visit is the form's starting
	// point; `PersistGate` has already rehydrated it by now. The
	// sub-unit is *not* restored from here — the URL carries that.
	const dispatch = useAppDispatch()
	const draft = useAppSelector((state) => state.reportDraft)

	const formik = useFormik<ReportFormValues>({
		initialValues: {
			programmeId: draft.programmeId,
			subUnit,
			answers: { ...draft.answers },
			texts: { ...draft.texts },
			notes: { ...draft.notes },
		},
		validationSchema: toFormikValidationSchema(reportSchema),
		onSubmit: async (values, helpers) => {
			createReport.reset()
			try {
				// Resolve the checklist the member is looking at: time
				// compliance's segment fields come from this programme's
				// schedule, so the payload must be built from the same
				// resolved items rather than the static template.
				const schedule =
					programmes.find((item) => String(item.id) === values.programmeId)?.programmeSchedule ??
					null
				await createReport.mutateAsync({
					programmeId: Number(values.programmeId),
					subUnit: values.subUnit,
					reportData: buildReportData(
						getChecklist(values.subUnit, { schedule }),
						values.answers,
						values.texts,
						values.notes,
					),
				})
				// The report is on the server — the draft has done its job.
				dispatch(clearDraft())
				void router.navigate({ to: '/' })
			} catch {
				// Rendered below from `createReport.error`.
			} finally {
				helpers.setSubmitting(false)
			}
		},
	})

	// Until the user picks one: the most recent programme that has already
	// taken place. Written straight into Formik so it never clobbers an
	// answer the member has already started.
	const defaultProgramme = useMemo(() => pickDefaultProgramme(programmes), [programmes])
	const { programmeId, answers, texts, notes, subUnit: formikSubUnit } = formik.values
	const { setFieldValue } = formik
	useEffect(() => {
		// Only fills an empty value, so it never clobbers a member's choice.
		if (!programmeId && defaultProgramme) {
			void setFieldValue('programmeId', String(defaultProgramme.id), false)
		}
	}, [programmeId, defaultProgramme, setFieldValue])

	// The general checklist's four programme fields are filled in for the
	// member: the programme's name, date and service time, plus today's
	// date as the submission date.
	//
	// `seededFields` remembers what we wrote, so a field we filled keeps
	// following a programme change until the member edits it — after which
	// it is theirs for good, including leaving it empty.
	const seededFields = useRef<Record<string, string>>({})
	useEffect(() => {
		const selected = programmes.find((item) => String(item.id) === programmeId)
		const seeds: Array<[string | undefined, string]> = [
			[PROGRAMME_NAME_KEY, selected?.title ?? ''],
			[PROGRAMME_DATE_KEY, selected?.date ?? ''],
			[SERVICE_TIME_KEY, formatTimeRange(selected?.startTime ?? null, selected?.endTime ?? null)],
			// Time compliance: the scheduled closing time *is* the
			// programme's endTime — members never type it.
			[SCHEDULED_CLOSING_KEY, selected?.endTime ?? ''],
			[DATE_SUBMITTED_KEY, toIsoDate(new Date())],
		]
		for (const [key, value] of seeds) {
			if (!key || !value) continue
			const current = texts[key]
			const editedByMember = current !== undefined && current !== seededFields.current[key]
			if (editedByMember || current === value) continue
			seededFields.current[key] = value
			// `key` is a checklist key, not a Formik path — the value belongs
			// under `texts`, exactly where `onText` writes it.
			void setFieldValue(`texts.${key}`, value, false)
		}
	}, [programmeId, programmes, texts, setFieldValue])

	// Time compliance: total time overrun = actual − scheduled closing
	// time. Both sides arrive as HH:MM (the time pickers, and the
	// programme's endTime), so the maths is plain minutes. Recomputed
	// whenever either end changes; writes only on a real difference, so
	// it settles instead of looping.
	const actualClosing = ACTUAL_CLOSING_KEY ? (texts[ACTUAL_CLOSING_KEY] ?? '') : ''
	const scheduledClosing = SCHEDULED_CLOSING_KEY ? (texts[SCHEDULED_CLOSING_KEY] ?? '') : ''
	useEffect(() => {
		if (!TOTAL_OVERRUN_KEY) return
		const actual = parseHhmm(actualClosing)
		const scheduled = parseHhmm(scheduledClosing)
		const next =
			actual === null || scheduled === null ? '' : formatOverrun(actual - scheduled)
		if ((texts[TOTAL_OVERRUN_KEY] ?? '') !== next) {
			void setFieldValue(`texts.${TOTAL_OVERRUN_KEY}`, next, false)
		}
	}, [actualClosing, scheduledClosing, texts, setFieldValue])

	// The URL owns which checklist is on screen; Formik keeps a copy so the
	// schema can read it. This keeps them in step when the URL changes —
	// a picked chip, or the back/forward buttons.
	useEffect(() => {
		if (subUnit !== formikSubUnit) {
			void setFieldValue('subUnit', subUnit, false)
		}
	}, [subUnit, formikSubUnit, setFieldValue])

	// Keep the draft in step with the form so a refresh loses nothing.
	// `saveDraft` drops the four seeded fields itself; the sub-unit is
	// left to the URL.
	useEffect(() => {
		dispatch(saveDraft({ programmeId, answers, texts, notes }))
	}, [programmeId, answers, texts, notes, dispatch])

	const selectedProgramme = programmes.find((item) => String(item.id) === programmeId)
	const sections = getChecklistSections(subUnit, { schedule: selectedProgramme?.programmeSchedule })
	const segmentCount = sections.find((group) => group.section === 'segments')?.items.length ?? 0

	const formError =
		formik.submitCount > 0
			? (formLevelError(formik.errors.answers) ?? formLevelError(formik.errors.texts))
			: null
	const programmeError = fieldError('programmeId', formik.touched, formik.errors)
	const error = createReport.isError
		? errorMessage(createReport.error)
		: (formError ?? programmeError)
	const pending = formik.isSubmitting || createReport.isPending

	const showProgrammePicker = !programmesQuery.isLoading && !programmesQuery.isError

	return (
		<PageContainer size="narrow">
			<h1 className="text-3xl font-bold text-ink md:text-4xl">Submit a report</h1>

			{programmesQuery.isError && (
				<div className="mt-6 space-y-4">
					<Alert>{errorMessage(programmesQuery.error)}</Alert>
					<Button variant="outline" onClick={() => void programmesQuery.refetch()}>
						Try again
					</Button>
				</div>
			)}

			{programmesQuery.isLoading && (
				<p className="mt-6 text-muted">Loading programmes…</p>
			)}

			{showProgrammePicker && programmes.length === 0 && (
				<div className="mt-6">
					<Alert tone="info">
						There are no programmes to file against yet. An admin needs to create one first.
					</Alert>
				</div>
			)}

			{showProgrammePicker && programmes.length > 0 && (
				<div className="mt-6">
					<Field label="Programme" htmlFor="report-programme" error={programmeError}>
						<Select
							id="report-programme"
							value={programmeId}
							onChange={(e) => void formik.setFieldValue('programmeId', e.target.value)}
						>
							{programmes.map((programme) => (
								<option key={programme.id} value={programme.id}>
									{programme.title} · {formatShortDate(programme.date)}
								</option>
							))}
						</Select>
					</Field>
				</div>
			)}

			<div className="mt-5">
				<SubUnitPicker
					value={subUnit}
					onChange={(unit) => {
						// The URL is the source of truth; the effect above
						// copies it into Formik.
						void navigate({ to: '/submit', search: { subUnit: unit }, replace: true })
					}}
				/>
			</div>

			{subUnit === 'time_compliance' && segmentCount === 0 && (
				<p className="mt-6 rounded-md border border-line bg-white px-4 py-3 text-[15px] text-muted">
					No schedule segments to fill in for this programme — only the closing times below
					apply.
				</p>
			)}

			<div className="mt-6 space-y-6">
				{sections.map((group) => (
					<ChecklistSection
						key={group.section}
						group={group}
						answers={formik.values.answers}
						onAnswer={(key, checked) => {
							void formik.setFieldValue(`answers.${key}`, checked)
						}}
						texts={formik.values.texts}
						onText={(key, value) => void formik.setFieldValue(`texts.${key}`, value)}
						notes={formik.values.notes}
						onNote={(key, value) => void formik.setFieldValue(`notes.${key}`, value)}
					/>
				))}
			</div>

			{error && <Alert className="mt-6">{error}</Alert>}

			<Button
				extraClassName="mt-6 w-full rounded-md py-3.5"
				disabled={pending}
				onClick={() => void formik.submitForm()}
			>
				{pending ? 'Submitting…' : 'Submit report'}
			</Button>
		</PageContainer>
	)
}
