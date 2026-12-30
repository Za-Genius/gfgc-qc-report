import { sql } from "drizzle-orm";
import { int, text, check, uniqueIndex, index, sqliteTable, unique } from "drizzle-orm/sqlite-core";
import { SUB_UNITS } from "../../shared/types.ts";
import type { ReportItem } from "../../shared/types.ts";
import type { Segment } from "../../shared/parseSchedule.ts"

export const users = sqliteTable("users", {
	id: int().primaryKey({ autoIncrement: true }),
	name: text().notNull(),
	passwordHash: text().notNull(),
	email: text().notNull().unique(),
	isSuper: int("is_super", { mode: "boolean" }).notNull().default(false),
	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),
})


export const programmes = sqliteTable("programmes", {
	id: int().primaryKey({ autoIncrement: true }),
	title: text().notNull(),
	date: text("date").notNull(),
	startTime: text("start_time"),
	endTime: text("end_time"),
	createdBy: int('created_by').references(() => users.id).notNull(),
	programmeSchedule: text('programme_schedule', { mode: 'json' })
		.$type<Segment[]>(),

	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),

}, (table) => [
	uniqueIndex("programmes_title_date_uq").on(table.title, table.date),
	check("programmes_date_format", sql`date IS date(date)`)
])


export const reports = sqliteTable("reports", {
	id: int().primaryKey({ autoIncrement: true }),
	userId: int('user_id').references(() => users.id).notNull(),
	programmeId: int('programme_id').references(() => programmes.id).notNull(),
	subUnit: text('sub_unit', { enum: SUB_UNITS }).notNull(),

	reportData: text('report_data', { mode: "json" }).$type<ReportItem[]>().notNull(),
	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),

}, (table) => [
	unique('rpt_user_programme_subunit').on(table.userId, table.programmeId, table.subUnit),
	index('rpt_programme_idx').on(table.programmeId),
	check('sub_unit_check', sql`${table.subUnit} IN (${sql.raw(
		SUB_UNITS.map((s) => `'${s}'`).join(', '))})`)
])
