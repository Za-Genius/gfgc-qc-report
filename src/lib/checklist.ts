import formShapeJson from '../../shared/form_shape.json'
import { SUB_UNITS } from '../../shared/types'
import type { Segment } from '../../shared/parseSchedule'
import type { ReportItem, SubUnit } from '../../shared/types'
import { formatTimeRange } from './format'

/** Chip/label copy exactly as used in the design mock-ups. */
export const SUB_UNIT_LABELS: Record<SubUnit, string> = {
  general: 'General',
  facility_inspection_and_sanitation: 'Facility Inspection & Sanitation',
  media: 'Media',
  technical: 'Technical',
  choir: 'Choir',
  protocol: 'Protocol',
  ushers: 'Ushering',
  security: 'Security',
  welfare: 'Welfare & Hospitality',
  children_ministry: "Children's Ministry",
  time_compliance: 'Time Compliance',
}

/** Human-readable titles for the section headers of each checklist. */
const SECTION_TITLES: Record<string, string> = {
  header: 'Header',
  programme_information: 'Programme information',
  attendance: 'Attendance',
  sign_off: 'Sign off',
  pre_service: 'Pre-service inspection',
  post_service: 'Post-service inspection',
  sanitation: 'Sanitation',
  media_department: 'Media department',
  online_service: 'Online service',
  inspection: 'Inspection',
  preteen_teen_church: 'Preteen / teen church',
  childrens_church: "Children's church",
  baby_toddler_class: 'Baby & toddler class',
  segments: 'Service segments',
  closing: 'Closing',
}

const formShape = formShapeJson as unknown as Record<SubUnit, ReportItem[]>

/** Anything that changes which items a checklist shows for one screen. */
export interface ChecklistOptions {
  /**
   * The selected programme's schedule. Time compliance's segment fields
   * are generated from it — one per scheduled segment — so the member
   * can only record overrun/under for what was actually planned.
   */
  schedule?: Segment[] | null
}

/** Every checklist item for a sub-unit, in form order. */
export function getChecklist(subUnit: SubUnit, options?: ChecklistOptions): ReportItem[] {
  const template = formShape[subUnit] ?? []
  if (subUnit !== 'time_compliance') return template

  const segments: ReportItem[] = (options?.schedule ?? []).map((segment) => ({
    sub_unit: 'time_compliance',
    section: 'segments',
    name: segment.title,
    input_type: 'input',
    value: '',
    // The planned window, so the inspector can judge the variance they
    // are about to type.
    hint: segment.start && segment.end ? formatTimeRange(segment.start, segment.end) : undefined,
  }))
  // Schedule first (form order), then the template's closing block.
  return [...segments, ...template]
}

export interface ChecklistGroup {
  section: string
  title: string
  items: ReportItem[]
}

/** Checklist items grouped by section, preserving the order of the form shape. */
export function getChecklistSections(subUnit: SubUnit, options?: ChecklistOptions): ChecklistGroup[] {
  const groups: ChecklistGroup[] = []
  for (const item of getChecklist(subUnit, options)) {
    let group = groups.find((g) => g.section === item.section)
    if (!group) {
      group = {
        section: item.section,
        title: SECTION_TITLES[item.section] ?? titleCase(item.section),
        items: [],
      }
      groups.push(group)
    }
    group.items.push(item)
  }
  return groups
}

/** Stable key for one checklist item across all app state maps. */
export function itemKey(item: ReportItem): string {
  return `${item.sub_unit ?? ''}/${item.section}/${item.name}`
}

/** `itemKey` for one named field, or `undefined` when the checklist has no such field. */
export function fieldKey(subUnit: SubUnit, section: string, name: string): string | undefined {
  const item = getChecklist(subUnit).find((i) => i.section === section && i.name === name)
  return item ? itemKey(item) : undefined
}

/**
 * Fields the *screen* fills in, never the member: the general
 * checklist's programme name/date/service time/date submitted, and time
 * compliance's scheduled closing time (from the programme's endTime)
 * and total time overrun (computed). The "at least one field" guard
 * skips them, and the saved draft drops them so a reload re-derives
 * them instead of freezing yesterday's values.
 */
export const PROGRAMME_NAME_KEY = fieldKey('general', 'programme_information', 'programme')
export const PROGRAMME_DATE_KEY = fieldKey('general', 'programme_information', 'date')
export const SERVICE_TIME_KEY = fieldKey('general', 'programme_information', 'service time')
export const DATE_SUBMITTED_KEY = fieldKey('general', 'sign_off', 'date submitted')
export const SCHEDULED_CLOSING_KEY = fieldKey('time_compliance', 'closing', 'scheduled closing time')
export const ACTUAL_CLOSING_KEY = fieldKey('time_compliance', 'closing', 'actual closing time')
export const TOTAL_OVERRUN_KEY = fieldKey('time_compliance', 'closing', 'total time overrun')
export const OTHERS_KEY = fieldKey('time_compliance', 'closing', 'others')

export const PRE_FILLED_KEYS = new Set(
  [
    PROGRAMME_NAME_KEY,
    PROGRAMME_DATE_KEY,
    SERVICE_TIME_KEY,
    DATE_SUBMITTED_KEY,
    SCHEDULED_CLOSING_KEY,
    TOTAL_OVERRUN_KEY,
  ].filter((key): key is string => key !== undefined),
)

/** "church cleaned" -> "Church cleaned" */
export function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export { SUB_UNITS }
