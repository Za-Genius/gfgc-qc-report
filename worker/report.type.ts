import * as z from "zod"
import { SUB_UNITS, type ReportItem } from "../shared/types.ts"

const baseItem = z.object({
	section: z.string(),
	name: z.string()
})

const checkboxItem = baseItem.extend({
	input_type: z.literal("checkbox"),
	standard: z.string(),
	value: z.object({
		// null = the standard was left unanswered on the checklist
		checked: z.boolean().nullable(),
		grade: z.literal(["", "excellent", "good", "bad"]),
		remarks: z.string(),
		recommendations: z.string(),
		commendations: z.string(),
		strength: z.string(),
		A_O_I: z.string()
	})
})
const fieldItem = baseItem.extend({
	input_type: z.literal(["input", "textarea", "dropdown", "date", "time"]),
	value: z.string()
})

const reportData = z.discriminatedUnion("input_type", [
	checkboxItem,
	fieldItem
]) satisfies z.ZodType<ReportItem>

export const createReportSchema = z.object({
	subUnit: z.enum(SUB_UNITS),
	reportData: z.array(reportData)
})

