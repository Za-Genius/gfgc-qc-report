import { defineRelations, sql } from "drizzle-orm";
import { int, text, uniqueIndex, sqliteTable } from "drizzle-orm/sqlite-core";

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
	date: int('created_at', { mode: 'timestamp' }).notNull(),
	createdBy: int('created_by').references(() => users.id).notNull(),

	createdAt: int('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: int('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date()),

}, (table) => [
	uniqueIndex("name_idx").on(table.title),
])



