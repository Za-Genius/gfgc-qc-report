import { parseSchedule } from '../../shared/parseSchedule'
import type { Segment } from '../../shared/parseSchedule'

/**
 * The programme form stores the schedule as free text; the API stores
 * parsed segments. These two helpers straddle that boundary.
 */

/** Free text → segments + the lines that could not be understood. */
export function parseProgrammeSchedule(text: string): {
	segments: Segment[]
	errors: string[]
} {
	return parseSchedule(text)
}

/** Stored segments → the free text the edit form shows. */
export function formatProgrammeSchedule(segments: Segment[]): string {
	return segments.map((segment) => `${segment.title}\n${segment.start} - ${segment.end}`).join('\n\n')
}
