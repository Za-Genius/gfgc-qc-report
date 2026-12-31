import { Hono } from "hono";
import type { AppDb } from "./index.ts";
import { programmes, reports, users } from "./db/schema.ts";
import { desc, eq, and, gte, inArray, lte } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { zValidator } from "@hono/zod-validator";
import { createReportSchema } from "./report.type.ts";
import { mapDbError } from "./db/error.ts";

const reportRoute = new Hono<{ Bindings: Env; Variables: { DB: AppDb, userId: number } }>()

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * GET /api/report?from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Reports grouped by programme. The range filters on the *programme's*
 * date — a report belongs to the date of the service it was filed for,
 * not the day the member submitted it.
 */
reportRoute.get("/", async (c) => {
	const from = c.req.query("from")
	const to = c.req.query("to")

	if (!from || !to || !ISO_DATE.test(from) || !ISO_DATE.test(to)) {
		throw new HTTPException(400, { message: "from and to are required and must be dates in YYYY-MM-DD format" })
	}
	if (to < from) {
		throw new HTTPException(400, { message: "to must not be before from" })
	}

	const programmeList = await c.var.DB.select().from(programmes)
		.where(and(gte(programmes.date, from), lte(programmes.date, to)))
		.orderBy(desc(programmes.date), desc(programmes.id))

	if (!programmeList.length) {
		return c.json({ message: "reports resource fetched successfully", data: [] })
	}

	const reportList = await c.var.DB.select({
		id: reports.id,
		userId: reports.userId,
		programmeId: reports.programmeId,
		subUnit: reports.subUnit,
		reportData: reports.reportData,
		createdAt: reports.createdAt,
		updatedAt: reports.updatedAt,
		submittedBy: users.name,
	})
		.from(reports)
		.innerJoin(users, eq(users.id, reports.userId))
		.where(inArray(reports.programmeId, programmeList.map((programme) => programme.id)))
		.orderBy(desc(reports.createdAt))

	const data = programmeList.map((programme) => ({
		programme,
		reports: reportList.filter((report) => report.programmeId === programme.id),
	}))

	return c.json({ message: "reports resource fetched successfully", data })
})

reportRoute.get("/:progId", async (c) => {
	const progId = +(c.req.param().progId)
	const lastProg = await c.var.DB.query.programmes.findFirst({ orderBy: { id: "desc" } })
	const programmeId = progId ?? lastProg?.id

	if (!programmeId) throw new HTTPException(404, { message: "No programmes to report on" })

	const programme = await c.var.DB.query.programmes.findFirst({ where: { id: programmeId } })
	if (!programme) throw new HTTPException(404, { message: "The given programme id does not exist" })

	const result = await c.var.DB.select().from(reports).where(eq(reports.programmeId, programmeId)).orderBy(desc(reports.createdAt))

	const data = {
		programme,
		reports: result,
	}
	return c.json({ message: "reports resource fetched successfully", data })

})

reportRoute.post("/:progId", zValidator("json", createReportSchema), async (c) => {
	const progId = +(c.req.param().progId)
	const userId = c.var.userId
	const payload = c.req.valid("json")

	const programme = await c.var.DB.query.programmes.findFirst({ where: { id: progId } })
	if (!programme) throw new HTTPException(404, { message: `Programme with id: ${progId} not found` })

	const existing = await c.var.DB.query.reports.findFirst({
		where: { userId, programmeId: progId, subUnit: payload.subUnit },
		columns: { id: true },
	})
	if (existing) {
		throw new HTTPException(409, { message: `You have already submitted a report for this programme's ${payload.subUnit} unit` })
	}

	try {
		const newReport = await c.var.DB.insert(reports).values(
			{
				userId,
				programmeId: progId,
				...payload
			}
		).returning()
		return c.json({ message: "report resource created successfully", data: newReport }, 201)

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
