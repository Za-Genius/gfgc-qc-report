import { itemKey } from './checklist'
import type { ApiReport } from './apiTypes'
import type { ReportItem } from '../../shared/types'

/**
 * Build the POST /api/report/:progId body from the form state.
 *
 * `items` is what is on screen — the resolved checklist, not the raw
 * template — so time compliance's schedule-generated segments travel with
 * the report. Every item is sent so the stored report is the complete
 * form: untouched standards keep `checked: null` (unanswered) and the
 * notes box lands in `remarks`.
 */
export function buildReportData(
	items: ReportItem[],
	answers: Record<string, boolean>,
	texts: Record<string, string>,
	notes: Record<string, string>,
): ReportItem[] {
	return items.map((item) => {
		const key = itemKey(item)
		if (item.input_type === 'checkbox') {
			const note = notes[key]
			return {
				...item,
				value: {
					...item.value,
					checked: answers[key] ?? null,
					remarks: note ? note : item.value.remarks,
				},
			}
		}
		return { ...item, value: texts[key] ?? '' }
	})
}

/**
 * Flatten a stored report into the `itemKey → met` map the dashboard
 * cards consume. Only answered standards are included.
 *
 * Keys are rebuilt from the report's own sub-unit: the worker's zod
 * schema strips the template's `sub_unit` field, so the stored items
 * only carry `section` + `name`.
 */
export function reportResults(report: ApiReport): Record<string, boolean> {
	const results: Record<string, boolean> = {}
	for (const item of report.reportData) {
		if (item.input_type !== 'checkbox') continue
		if (item.value.checked === null || item.value.checked === undefined) continue
		results[`${report.subUnit}/${item.section}/${item.name}`] = item.value.checked
	}
	return results
}

/**
 * The programme pre-selected on the submit screen: the most recent
 * programme that has already taken place (never a future one).
 */
export function pickDefaultProgramme<T extends { date: string }>(programmes: T[]): T | undefined {
	const today = new Date()
	const pad = (n: number) => String(n).padStart(2, '0')
	const todayIso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

	const past = programmes.filter((programme) => programme.date <= todayIso)
	const pool = past.length ? past : programmes
	return [...pool].sort((a, b) => b.date.localeCompare(a.date))[0]
}
