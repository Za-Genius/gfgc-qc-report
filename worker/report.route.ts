import { Hono } from "hono";
import type { AppDb } from "./index.ts";
import { reports } from "./db/schema.ts";
import { desc, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { zValidator } from "@hono/zod-validator";
import { createReportSchema } from "./report.type.ts";
import { mapDbError } from "./db/error.ts";


const reportRoute = new Hono<{ Bindings: Env; Variables: { DB: AppDb, userId: number } }>()


reportRoute.get("/:progId", async (c) => {
	const progId = +(c.req.param().progId)
	const lastProg = await c.var.DB.query.programmes.findFirst({ orderBy: { id: "desc" } })
	const programmeId = progId ?? lastProg?.id

	if (!programmeId) throw new HTTPException(404, { message: "No programmes to report on" })

	const result = await c.var.DB.select().from(reports).where(eq(reports.programmeId, programmeId)).orderBy(desc(reports.createdAt))
	return c.json({ message: "reports resource fetched successfully", data: result })

})

reportRoute.post("/:progId", zValidator("json", createReportSchema), async (c) => {
	const progId = +(c.req.param().progId)
	const userId = c.var.userId
	const payload = c.req.valid("json")

	const programme = await c.var.DB.query.programmes.findFirst({ where: { id: progId } })
	if (!programme) throw new HTTPException(404, { message: `Programme with id: ${progId} not found` })

	try {
		const newReport = c.var.DB.insert(reports).values(
			{
				userId,
				programmeId: progId,
				...payload
			}
		).returning()
		return c.json({ message: "reports resource fetched successfully", data: newReport })

	} catch (error) {
		console.error(error, error instanceof Error ? error.cause : undefined)
		const mapped = mapDbError(error)
		if (mapped) {
			return c.json({ message: mapped.message }, mapped.status)
		}
		return c.json({ message: 'Something went wrong' }, 500)
	}

})


export default reportRoute
