import { sql } from "drizzle-orm";
import { int, text, check, uniqueIndex, index, sqliteTable, unique } from "drizzle-orm/sqlite-core";
import { SUB_UNITS } from "../../shared/types.ts";
import type { ReportItem } from "../../shared/types.ts";

export const users = sqliteTable("users", {
	id: int().primaryKey({ autoIncrement: true }),
	name: text().notNull(),
	password: text().notNull(),
	email: text().notNull().unique(),
	isSuper: int("is_super", { mode: "boolean" }).notNull().default(false),
	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),
}, (table) => [
	uniqueIndex("email_idx").on(table.email),
])


export const programmes = sqliteTable("programmes", {
	id: int().primaryKey({ autoIncrement: true }),
	title: text().notNull(),
	date: int("date", { mode: 'timestamp' }).notNull(),
	startTime: text("start_time"),
	endTime: text("end_time"),
	createdBy: int('created_by').references(() => users.id).notNull(),
	programmeSchedule: text('programme_schedule'),

	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),

}, (table) => [
	uniqueIndex("name_idx").on(table.title, table.date),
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
	check('sub_unit_check', sql`${table.subUnit} IN (
		'general',
		'facility_inspection_and_sanitation',
		'media',
		'technical',
		'choir',
		'protocol',
		'ushers',
		'security',
		'welfare',
		'children_ministry',
		'time_compliance'
		)`)
])
