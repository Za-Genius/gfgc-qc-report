import type { SubUnit } from '../../shared/types'
import type { Programme, ProgrammeFormValues, SubmittedReport } from './types'

/**
 * In-memory sample data standing in for the API.
 *
 * TODO(api): swap these helpers for fetch() calls against the Hono
 * worker (GET/POST /programme, GET/POST /report, ...). The signatures
 * below are the shape the pages already depend on.
 */

let nextProgrammeId = 4
let nextReportId = 100

/**
 * Build itemKey()-style results (`sub_unit/section/name`) from a flat
 * name → met map, grouped per form section so duplicate item names
 * (e.g. "church cleaned" in pre- and post-service) stay distinct.
 */
function checklist(
  subUnit: SubUnit,
  section: string,
  entries: Record<string, boolean>,
): Record<string, boolean> {
  const results: Record<string, boolean> = {}
  for (const [name, met] of Object.entries(entries)) {
    results[`${subUnit}/${section}/${name}`] = met
  }
  return results
}

const programmes: Programme[] = [
  {
    id: 1,
    title: 'Crossover Service',
    date: '2026-12-31',
    startTime: '22:00',
    endTime: '01:00',
    schedule: null,
    reportCount: 0,
  },
  {
    id: 2,
    title: 'Testimony Sunday',
    date: '2026-12-27',
    startTime: '08:00',
    endTime: '11:00',
    schedule: '8:00 Opening prayer\n8:15 Praise and worship\n9:00 Sermon',
    reportCount: 4,
  },
  {
    id: 3,
    title: 'Christmas Service',
    date: '2026-12-25',
    startTime: '09:00',
    endTime: '11:00',
    schedule: null,
    reportCount: 9,
  },
]

/** Reports for the current week — figures match the dashboard mock-up. */
const reports: SubmittedReport[] = [
  {
    id: 1,
    programmeId: 2,
    programmeTitle: 'Testimony Sunday',
    programmeDate: '2026-12-27',
    subUnit: 'choir',
    submittedBy: 'Member A',
    results: checklist('choir', 'inspection', {
      'choir present before call time': true,
      'testimony songs prepared': false,
      'uniform complete': false,
      'worship rehearsal completed': false,
      'worship atmosphere sustained': true,
    }),
  },
  {
    id: 2,
    programmeId: 2,
    programmeTitle: 'Testimony Sunday',
    programmeDate: '2026-12-27',
    subUnit: 'security',
    submittedBy: 'Member B',
    results: checklist('security', 'inspection', {
      'traffic control': true,
      'parking organisation': true,
      'security personnel stationed': true,
      'emergency exits monitored': true,
      'crowd control maintained': false,
    }),
  },
  {
    id: 3,
    programmeId: 2,
    programmeTitle: 'Testimony Sunday',
    programmeDate: '2026-12-27',
    subUnit: 'facility_inspection_and_sanitation',
    submittedBy: 'Member C',
    results: {
      ...checklist('facility_inspection_and_sanitation', 'pre_service', {
        'church cleaned': true,
        'auditorium arranged': true,
        'toilets cleaned': false,
        'running water': true,
        'air conditioners': true,
        'generator tested': true,
        'emergency lighting': true,
        'directional signage': true,
        'waste bins emptied': true,
      }),
      ...checklist('facility_inspection_and_sanitation', 'post_service', {
        'church cleaned': true,
        'lost & found items secured': true,
        'waste cleared': true,
        'equipment returned/stored': true,
      }),
      ...checklist('facility_inspection_and_sanitation', 'sanitation', {
        'hall cleaned before service': true,
        'restrooms monitored': true,
        'compound maintained': true,
        'waste bins emptied': true,
      }),
    },
  },
  {
    id: 4,
    programmeId: 2,
    programmeTitle: 'Testimony Sunday',
    programmeDate: '2026-12-27',
    subUnit: 'media',
    submittedBy: 'Member D',
    results: {
      ...checklist('media', 'media_department', {
        'livestream active before service': true,
        'testimony graphics displayed': true,
        'camera operators positioned': true,
        'photography coverage': true,
        'testimony recording': true,
        'audio synchronized': true,
        'recording active': true,
        'backup recording available': true,
      }),
      ...checklist('media', 'online_service', {
        'livestream started on time': true,
        'live viewer count recorded': true,
        'service pictures uploaded (instagram)': true,
        'qa/qc engagement in live comments': true,
        'stream sound & visual quality': true,
      }),
    },
  },
]

export function listProgrammes(): Programme[] {
  return [...programmes]
}

export function getProgramme(id: number): Programme | undefined {
  return programmes.find((p) => p.id === id)
}

export function createProgramme(values: ProgrammeFormValues): Programme {
  const programme: Programme = {
    id: nextProgrammeId++,
    title: values.title.trim(),
    date: values.date,
    startTime: values.startTime || null,
    endTime: values.endTime || null,
    schedule: values.schedule.trim() || null,
    reportCount: 0,
  }
  programmes.push(programme)
  return programme
}

export function updateProgramme(id: number, values: ProgrammeFormValues): void {
  const programme = getProgramme(id)
  if (!programme) return
  programme.title = values.title.trim()
  programme.date = values.date
  programme.startTime = values.startTime || null
  programme.endTime = values.endTime || null
  programme.schedule = values.schedule.trim() || null
}

/**
 * The programme pre-selected on the submit screen: the most recent
 * programme that has already taken place (never a future one).
 */
export function getDefaultProgramme(): Programme | undefined {
  const today = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const todayIso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  const past = programmes
    .filter((p) => p.date <= todayIso)
    .sort((a, b) => b.date.localeCompare(a.date))
  return past[0] ?? programmes[0]
}

export function listReports(): SubmittedReport[] {
  return [...reports]
}

export function submitReport(input: {
  programmeId: number
  subUnit: SubUnit
  submittedBy: string
  results: Record<string, boolean>
}): void {
  const programme = getProgramme(input.programmeId)
  if (!programme) return
  reports.push({
    id: nextReportId++,
    programmeId: programme.id,
    programmeTitle: programme.title,
    programmeDate: programme.date,
    subUnit: input.subUnit,
    submittedBy: input.submittedBy,
    results: input.results,
  })
  programme.reportCount += 1
}
