import formShapeJson from '../../shared/form_shape.json'
import { SUB_UNITS } from '../../shared/types'
import type { ReportItem, SubUnit } from '../../shared/types'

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

/** Every checklist item for a sub-unit, in form order. */
export function getChecklist(subUnit: SubUnit): ReportItem[] {
  return formShape[subUnit] ?? []
}

export interface ChecklistGroup {
  section: string
  title: string
  items: ReportItem[]
}

/** Checklist items grouped by section, preserving the order of the form shape. */
export function getChecklistSections(subUnit: SubUnit): ChecklistGroup[] {
  const groups: ChecklistGroup[] = []
  for (const item of getChecklist(subUnit)) {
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
  return `${item.sub_unit}/${item.section}/${item.name}`
}

/** "church cleaned" -> "Church cleaned" */
export function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export { SUB_UNITS }
