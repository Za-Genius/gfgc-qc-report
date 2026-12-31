import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { PageContainer } from '../components/layout/PageContainer'
import { ReportCard } from '../components/dashboard/ReportCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { errorMessage } from '../lib/api'
import type { ReportGroup } from '../lib/apiTypes'
import { exportProgrammeXlsx } from '../lib/exportXlsx'
import { formatLongDate, formatShortDate, formatTimeRange, weekRange } from '../lib/format'
import { useReportRange } from '../lib/queries'
import { reportResults } from '../lib/reports'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * "This week's reports" — the dashboard shows ALL programmes that
 * fall within the selected 1‑week date range.  Each programme card
 * displays a "View Reports" button (when at least one report exists)
 * that navigates to a filtered view showing only that programme’s
 * reports.  The reports‑for‑a‑programme view is indicated by the
 * `progId` query parameter in the URL.
 */
export function DashboardPage() {
	const navigate = useNavigate()
	const defaults = weekRange()
	const search = useSearch({ from: '/_app/' })
	const from = search.from && ISO_DATE.test(search.from) ? search.from : defaults.from
	const to = search.to && ISO_DATE.test(search.to) ? search.to : defaults.to
	const progId = search.progId

	const groupsQuery = useReportRange(from, to)
	const groups = groupsQuery.data ?? []

	// Which report card is currently expanded (only one at a time).
	const [expandedKey, setExpandedKey] = useState<string | null>(null)
	const toggle = (key: string) =>
		setExpandedKey((prev) => (prev === key ? null : key))

	// XLSX export: the id of the programme currently being generated.
	const [exportingId, setExportingId] = useState<number | null>(null)
	const [exportError, setExportError] = useState<string | null>(null)

	async function handleExport(group: ReportGroup) {
		setExportingId(group.programme.id)
		setExportError(null)
		try {
			await exportProgrammeXlsx(group)
		} catch (error) {
			setExportError(errorMessage(error))
		} finally {
			setExportingId(null)
		}
	}

	// When progId is present, filter to that single programme; otherwise
	// show all programmes in the range.
	const visibleGroups = progId
		? groups.filter((g) => String(g.programme.id) === String(progId))
		: groups

	function updateRange(next: { from?: string; to?: string }) {
		void navigate({
			to: '/',
			search: {
				from: next.from ?? from,
				to: next.to ?? to,
				...(progId && { progId }),
			},
			replace: true,
		})
	}

	function handleProgrammeClick(id: string) {
		// Navigate to the dashboard with the programme filter applied.
		void navigate({
			to: '/',
			search: {
				from: from,
				to: to,
				progId: id,
			},
		})
	}

	function clearProgrammeFilter() {
		void navigate({
			to: '/',
			search: {
				from: from,
				to: to,
			},
		})
	}

	return (
		<PageContainer size="wide">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<h1 className="text-4xl font-bold text-ink">This week’s reports</h1>
					<p className="mt-2 text-[17px] text-muted">
						{formatLongDate(from)} to {formatLongDate(to)} · by programme date
					</p>
				</div>

				<div className="flex flex-wrap items-end gap-3">
					<div>
						<label
							htmlFor="range-from"
							className="mb-1.5 block text-sm font-semibold text-ink"
						>
							From
						</label>
						<div className="w-43.75 sm:w-48.75">
							<Input
								id="range-from"
								type="date"
								sizeClassName="h-14 px-3"
								value={from}
								onChange={(e) => updateRange({ from: e.target.value })}
							/>
						</div>
					</div>
					<div>
						<label
							htmlFor="range-to"
							className="mb-1.5 block text-sm font-semibold text-ink"
						>
							To
						</label>
						<div className="w-43.75 sm:w-48.75">
							<Input
								id="range-to"
								type="date"
								sizeClassName="h-14 px-3"
								value={to}
								onChange={(e) => updateRange({ to: e.target.value })}
							/>
						</div>
					</div>
				</div>
			</div>

			{groupsQuery.isError && (
				<div className="mt-6 space-y-4">
					<Alert>{errorMessage(groupsQuery.error)}</Alert>
					<Button variant="outline" onClick={() => void groupsQuery.refetch()}>
						Try again
					</Button>
				</div>
			)}

			{exportError && (
				<div className="mt-6">
					<Alert>{exportError}</Alert>
				</div>
			)}

			{groupsQuery.isLoading && (
				<p className="mt-6 rounded-xl border border-line bg-white p-6 text-muted">
					Loading reports…
				</p>
			)}

			{/* If a programme is selected, show a back-to-all button and the reports for it. */}
			{progId && visibleGroups.length > 0 && (
				<div className="mt-6 flex items-center gap-4">
					<Button
						variant="outline"
						onClick={clearProgrammeFilter}
					>
						← Back to all programmes
					</Button>
					<p className="text-sm text-muted">
						Showing reports for: {visibleGroups[0]?.programme.title ?? ''}
					</p>
				</div>
			)}

			<div className="mt-6 space-y-8">
				{visibleGroups.map((group) => {
					const timeRange = formatTimeRange(
						group.programme.startTime,
						group.programme.endTime,
					)
					return (
						<section
							key={group.programme.id}
							className="overflow-hidden rounded-xl border border-line bg-white p-4"
						>
							<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
								<h2 className="text-xl font-bold text-ink">
									{group.programme.title}
								</h2>
								<p className="text-[15px] text-muted">
									{formatShortDate(group.programme.date)}
									{timeRange ? ` · ${timeRange}` : ''}
								</p>
							</div>

							{/* Programme card footer: export is always available when reports
							    exist; "View Reports" only when not already viewing them. */}
							{group.reports.length > 0 && (
								<div className="mt-3 flex flex-wrap items-center gap-3">
									{progId !== String(group.programme.id) && (
										<Button
											className='p-2'
											variant="outline"
											onClick={() => handleProgrammeClick(String(group.programme.id))}
										>
											View Reports
										</Button>
									)}
									<Button
										className='p-2'
										variant="outline"
										disabled={exportingId === group.programme.id}
										onClick={() => void handleExport(group)}
									>
										{exportingId === group.programme.id
											? 'Exporting…'
											: 'Export XLSX'}
									</Button>
									<span className="text-sm text-muted">
										{group.reports.length} report{group.reports.length > 1 ? 's' : ''}
									</span>
								</div>
							)}

							{/* When viewing a specific programme, show its reports directly. */}
							{progId && String(group.programme.id) === String(progId) && (
								<div className="mt-4 space-y-4">
									{group.reports.map((report) => {
										const key = String(report.id)
										return (
											<ReportCard
												key={key}
												subUnit={report.subUnit}
												submittedBy={report.submittedBy}
												results={reportResults(report)}
												expanded={expandedKey === key}
												onToggle={() => toggle(key)}
											/>
										)
									})}
								</div>
							)}
						</section>
					)
				})}

				{visibleGroups.length === 0 && !groupsQuery.isLoading && !groupsQuery.isError && (
					<p className="rounded-xl border border-line bg-white p-6 text-muted">
						No programme falls inside this date range yet.
					</p>
				)}
			</div>
		</PageContainer>
	)
}
