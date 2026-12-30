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
		checked: z.boolean(),
		grade: z.literal(["", "excellent", "good", "bad"]),
		remarks: z.string(),
		recommendations: z.string(),
		commendations: z.string(),
		strength: z.string(),
		A_O_I: z.string()
	})
})
const fieldItem = baseItem.extend({
	input_type: z.literal(["input", "textarea", "dropdown"]),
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

