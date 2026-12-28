import { defineRelations } from "drizzle-orm"
import * as schema from "./schema.ts"

export const relations = defineRelations(schema, (r) => ({
	programmes: {
		addedBy: r.one.users({
			from: r.programmes.createdBy,
			to: r.users.id,
			optional: false,
		})
	},
	users: {
		programmes: r.many.programmes()
	},
	reports: {
		user: r.one.users({
			from: r.reports.userId,
			to: r.users.id,
			optional: false,
		}),
		programme: r.one.programmes({
			from: r.reports.programmeId,
			to: r.programmes.id,
			optional: false,
		}),
	},
}))
