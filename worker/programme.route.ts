import { Hono } from "hono";
// import type { CreateProgInput } from "./programme.type.ts";
import type { Env, AppDb } from "./index.ts";
import { programmes } from "./db/schema.ts";
import { desc } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { zValidator } from "@hono/zod-validator";
import { createProgSchema } from "./programme.type.ts";
import { mapDbError } from "./db/error.ts";




const programme = new Hono<{ Bindings: Env; Variables: { DB: AppDb, userId: number } }>()

programme.get("/", async (c) => {
	const result = await c.var.DB.select().from(programmes).orderBy(desc(programmes.createdAt)).limit(10)
	return c.json({ message: "programmes resource fetched successfully", data: result })


})
programme.post("/", zValidator("json", createProgSchema), async (c) => {
	const userId = c.var.userId
	const user = await c.var.DB.query.users.findFirst({ where: { id: userId } })
	if (!user) {
		throw new HTTPException(401, { message: "user not found" })
	}
	if (!user.isSuper) throw new HTTPException(403, { message: "You are not allowed to perfom this action" })
	const payload = c.req.valid("json")
	const lastProgramme = await c.var.DB.query.programmes.findFirst()
	const currentDate = new Date()
	currentDate.setHours(0, 0, 0, 0)
	const lastProgDate = lastProgramme ? new Date(lastProgramme.date) : currentDate

	if (new Date(payload.date) < lastProgDate) {
		throw new HTTPException(400, { message: "New programme must be today or in the future" })
	}
	try {
		const newProgramme = await c.var.DB.insert(programmes).values({
			title: payload.title,
			startTime: payload.startTime,
			endTime: payload.endTime,
			date: payload.date,
			programmeSchedule: payload.programmeSchedule,
			createdBy: userId,
		}).returning()

		return c.json({ message: "programmes resource created successfully", data: newProgramme })


	} catch (error: any) {
		console.error(error, error instanceof Error ? error.cause : undefined)
		const mapped = mapDbError(error)
		if (mapped) {
			return c.json({ message: mapped.message }, mapped.status)
		}
		return c.json({ message: 'Something went wrong' }, 500)
	}
})
export default programme




