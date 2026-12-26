import { defineRelations } from "drizzle-orm"
import * as schema from "./schema"

export const relations = defineRelations(schema, (r) => ({
	programmes: {
		addedBy: r.one.users({
			from: r.programmes.createdBy,
			to: r.users.id,
		})
	},
	users: {
		programmes: r.many.programmes()
	}
}))
