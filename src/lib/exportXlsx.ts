import type { Cell, Row } from 'write-excel-file/browser'
import type { ApiProgramme, ReportGroup, SubmittedReport } from './apiTypes'
import { SUB_UNIT_LABELS, getChecklistSections, titleCase } from './checklist'
import { formatLongDate, formatShortDate, formatTimeRange } from './format'

/** A worksheet of the generated workbook (structurally a write-excel-file `Sheet`). */
export interface ExportSheet {
	sheet: string
	data: Row[]
}

const HEADER_BG = '#f1f5f9'
const TOTAL_BG = '#eef2ff'
const MET_COLOR = '#15803d'
const NOT_MET_COLOR = '#b91c1c'

function headerRow(labels: string[]): Row {
	return labels.map((label) => ({
		value: label,
		fontWeight: 'bold' as const,
		backgroundColor: HEADER_BG,
	}))
}

/** Per-report tallies shown on the summary sheet. */
interface ReportCounts {
	met: number
	notMet: number
	unanswered: number
	texts: number
}

function countReport(report: SubmittedReport): ReportCounts {
	const counts: ReportCounts = { met: 0, notMet: 0, unanswered: 0, texts: 0 }
	for (const item of report.reportData) {
		if (item.input_type === 'checkbox') {
			if (item.value.checked === true) counts.met++
			else if (item.value.checked === false) counts.notMet++
			else counts.unanswered++
		} else if (String(item.value).trim() !== '') {
			counts.texts++
		}
	}
	return counts
}

/** "27 Dec 2026, 09:15" from an ISO timestamp, taken as stored (no tz shift). */
function stamp(iso: string): string {
	const date = iso.slice(0, 10)
	const time = iso.slice(11, 16)
	return time ? `${formatShortDate(date)}, ${time}` : formatShortDate(date)
}

/**
 * Sheet 1: programme header, schedule, then one row per report with
 * Met / Not met / unanswered tallies and a totals row.
 */
function buildSummarySheet(group: ReportGroup): Row[] {
	const { programme, reports } = group
	const timeRange = formatTimeRange(programme.startTime, programme.endTime)
	const schedule = programme.programmeSchedule ?? []

	const rows: Row[] = [
		[{ value: programme.title, fontWeight: 'bold', fontSize: 16 }],
		[{ value: 'Quality control report', fontStyle: 'italic' }],
		[],
		[{ value: 'Date', fontWeight: 'bold' }, formatLongDate(programme.date)],
		[{ value: 'Time', fontWeight: 'bold' }, timeRange || '—'],
	]

	if (schedule.length > 0) {
		rows.push([{ value: 'Schedule', fontWeight: 'bold' }])
		for (const segment of schedule) {
			const window_ = formatTimeRange(segment.start, segment.end)
			rows.push([null, window_ ? `${window_} — ${segment.title}` : segment.title])
		}
	}

	rows.push(
		[],
		headerRow([
			'Sub-unit',
			'Submitted by',
			'Submitted',
			'Met',
			'Not met',
			'Unanswered',
			'Text answers',
		]),
	)

	const totals: ReportCounts = { met: 0, notMet: 0, unanswered: 0, texts: 0 }
	for (const report of reports) {
		const counts = countReport(report)
		totals.met += counts.met
		totals.notMet += counts.notMet
		totals.unanswered += counts.unanswered
		totals.texts += counts.texts
		rows.push([
			SUB_UNIT_LABELS[report.subUnit],
			report.submittedBy,
			stamp(report.createdAt),
			counts.met,
			counts.notMet,
			counts.unanswered,
			counts.texts,
		])
	}

	const boldTotal = (value: string | number): Cell => ({
		value,
		fontWeight: 'bold',
		backgroundColor: TOTAL_BG,
	})
	rows.push([
		boldTotal('Total'),
		boldTotal(''),
		boldTotal(''),
		boldTotal(totals.met),
		boldTotal(totals.notMet),
		boldTotal(totals.unanswered),
		boldTotal(totals.texts),
	])

	return rows
}

/**
 * One sheet per report: programme/sub-unit header, then every stored
 * item — answered or not — with its result and remarks. Text answers
 * (schedule overruns, closing times, general fields) land in the
 * result column.
 */
function buildReportSheet(group: ReportGroup, report: SubmittedReport): Row[] {
	const { programme } = group
	const timeRange = formatTimeRange(programme.startTime, programme.endTime)
	// The schedule gives the `segments` section its friendly title too.
	const sectionTitles = new Map(
		getChecklistSections(report.subUnit, { schedule: programme.programmeSchedule }).map(
			(s) => [s.section, s.title],
		),
	)
	const label = SUB_UNIT_LABELS[report.subUnit]

	const rows: Row[] = [
		[{ value: programme.title, fontWeight: 'bold', fontSize: 14 }],
		[{ value: `${formatLongDate(programme.date)}${timeRange ? ` · ${timeRange}` : ''}` }],
		[{ value: `${label} — submitted by ${report.submittedBy} — ${stamp(report.createdAt)}` }],
		[],
		headerRow(['Section', 'Standard', 'Result / answer', 'Remarks']),
	]

	for (const item of report.reportData) {
		const section = sectionTitles.get(item.section) ?? titleCase(item.section)
		if (item.input_type === 'checkbox') {
			const checked = item.value.checked
			const result: Cell =
				checked === true
					? { value: 'Met', fontWeight: 'bold', textColor: MET_COLOR }
					: checked === false
						? { value: 'Not met', fontWeight: 'bold', textColor: NOT_MET_COLOR }
						: null // unanswered — row kept, result cell blank
			rows.push([section, item.name, result, item.value.remarks || null])
		} else {
			const answer = String(item.value ?? '').trim()
			rows.push([section, item.name, answer || null, null])
		}
	}

	return rows
}

/**
 * Excel caps sheet names at 31 characters and forbids `: \ / ? * [ ]`.
 * Two reports can share a sub-unit, so names are de-duplicated too.
 */
function sheetName(label: string, taken: Set<string>): string {
	const base = label.replace(/[\\/*?:[\]]/g, '-').slice(0, 31).trim() || 'Report'
	let name = base
	let n = 2
	while (taken.has(name.toLowerCase())) {
		const suffix = ` (${n})`
		name = `${base.slice(0, 31 - suffix.length)}${suffix}`
		n++
	}
	taken.add(name.toLowerCase())
	return name
}

/** Every worksheet of a programme's workbook: Summary, then one per report. */
export function buildProgrammeSheets(group: ReportGroup): ExportSheet[] {
	const taken = new Set<string>(['summary'])
	const sheets: ExportSheet[] = [
		{ sheet: 'Summary', data: buildSummarySheet(group) },
	]
	for (const report of group.reports) {
		sheets.push({
			sheet: sheetName(SUB_UNIT_LABELS[report.subUnit], taken),
			data: buildReportSheet(group, report),
		})
	}
	return sheets
}

/** "Testimony Sunday - QC Report - 2026-01-04.xlsx", minus filesystem-illegal characters. */
export function exportFileName(programme: ApiProgramme): string {
	const base = `${programme.title} - QC Report - ${programme.date}`
		.replace(/[<>:"/\\|?*]/g, '-')
		.replace(/\s+/g, ' ')
		.trim()
	return `${(base || 'Programme report').slice(0, 120)}.xlsx`
}

/**
 * Generate the programme's full report as an .xlsx workbook and
 * download it. The writer is imported on demand, so its bundle cost
 * is only paid when someone actually clicks export.
 *
 * `worker: false` runs the (tiny) zip step on the main thread — the
 * files here are a few kilobytes, and it keeps the export working
 * everywhere without Web Worker support.
 */
export async function exportProgrammeXlsx(group: ReportGroup): Promise<string> {
	const sheets = buildProgrammeSheets(group)
	const fileName = exportFileName(group.programme)
	const { default: writeExcelFile } = await import('write-excel-file/browser')
	await writeExcelFile(sheets, { worker: false }).toFile(fileName)
	return fileName
}
