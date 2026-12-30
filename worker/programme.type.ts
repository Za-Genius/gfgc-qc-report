
import * as z from 'zod'


export const createProgSchema = z.object({
	title: z.string(),
	date: z.string().date(),
	startTime: z.string(),
	endTime: z.string(),
	programmeSchedule: z.array(z.object({
		id: z.string(),
		title: z.string(),
		start: z.string(),
		end: z.string(),
		plannedSeconds: z.number()

	}))
})

export type CreateProgPayload = z.infer<typeof createProgSchema>
