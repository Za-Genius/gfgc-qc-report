import { z } from 'zod'
import { getChecklist, itemKey, PRE_FILLED_KEYS } from './checklist'
import { parseSchedule } from '../../shared/parseSchedule'
import { SUB_UNITS } from '../../shared/types'

/**
 * Client-side mirrors of the worker's schemas (`worker/*.type.ts`).
 *
 * They reject bad input before a request is made and phrase the failure
 * the same way the API would, so the form never depends on a round trip
 * to tell the member what is wrong.
 */

/** Mirrors `signInSchema` in worker/auth.type.ts. */
export const signInSchema = z.object({
	email: z.email('Enter a valid email address.'),
	password: z.string().min(5, 'Password must be at least 5 characters.'),
})

/**
 * The create/edit programme form.
 *
 * `schedule` is free text ("8:00 Opening prayer" lines) that only the
 * shared parser can read, so it is checked here rather than by the shape
 * alone. The pages still run the same parser to build the payload.
 */
export const programmeSchema = z
	.object({
		title: z.string().trim().min(1, 'Give the programme a title.'),
		date: z
			.string()
			.min(1, 'Pick a date for the programme.')
			.date('Pick a date in YYYY-MM-DD format.'),
		startTime: z.string(),
		endTime: z.string(),
		schedule: z.string(),
	})
	.superRefine((values, ctx) => {
		const { errors } = parseSchedule(values.schedule)
		if (errors.length > 0) {
			ctx.addIssue({
				code: 'custom',
				path: ['schedule'],
				message: errors.join('\n'),
			})
		}
	})

/**
 * The checklist form.
 *
 * The "at least one answer" rule is a cross-field rule: it depends on
 * which sub-unit is selected, so it lives in a refinement rather than on
 * any single field. Two flavours, because not every checklist has
 * Met/Not met toggles — time compliance and general are text-only — and
 * a toggle can never be pressed where none exist.
 */
export const reportSchema = z
	.object({
		/** id of the programme being reported on (a <select>, so a string) */
		programmeId: z.string().min(1, 'Choose a programme before submitting your report.'),
		subUnit: z.enum(SUB_UNITS),
		answers: z.record(z.string(), z.boolean()),
		texts: z.record(z.string(), z.string()),
		notes: z.record(z.string(), z.string()),
	})
	.superRefine((values, ctx) => {
		const checkboxes = getChecklist(values.subUnit).filter((item) => item.input_type === 'checkbox')

		if (checkboxes.length > 0) {
			const marked = checkboxes.some((item) => values.answers[itemKey(item)] !== undefined)
			if (!marked) {
				ctx.addIssue({
					code: 'custom',
					path: ['answers'],
					message: 'Mark at least one checklist item as met or not met before submitting.',
				})
			}
			return
		}

		// Text-only checklist: scan this sub-unit's own keys rather than
		// the template's items, because time compliance's segment fields
		// are generated from the selected programme's schedule and the
		// template doesn't know their names. `itemKey` namespaces every
		// key with its sub-unit, so texts typed on another checklist
		// never count. Pre-filled/computed fields are skipped: the
		// screen wrote those, the member did not.
		const prefix = `${values.subUnit}/`
		const typed = Object.entries(values.texts).some(
			([key, value]) =>
				key.startsWith(prefix) &&
				!PRE_FILLED_KEYS.has(key) &&
				typeof value === 'string' &&
				value.trim() !== '',
		)
		if (!typed) {
			ctx.addIssue({
				code: 'custom',
				path: ['texts'],
				message: 'Fill in at least one field on this checklist before submitting.',
			})
		}
	})
