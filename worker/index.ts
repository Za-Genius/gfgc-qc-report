import { Hono } from "hono";
import programme from "./programme.route.ts";
import { drizzle, DrizzleD1Database } from "drizzle-orm/d1";
import { relations } from './db/relation.ts'
import { authMeHandler, authMiddleware, authSignInHandler } from "./auth.ts";
import { zValidator } from "@hono/zod-validator";
import { signInSchema } from "./auth.type.ts";
import { HTTPException } from "hono/http-exception";
import reportRoute from "./report.route.ts";

export interface Env {
	GFGC_QC_REPORT: D1Database;
	GFGC_QC_AUTH_SESSION: KVNamespace;
}

export type AppDb = DrizzleD1Database<typeof relations>

const app = new Hono<{ Bindings: Env; Variables: { DB: AppDb } }>();


app.onError((err, c) => {
	if (err instanceof HTTPException) return c.json({ message: err.message }, err.status)
	console.error(err)
	return c.json({ message: "Internal Server Error" }, 500)
})

app.use('*', async (c, next) => {
	const db = drizzle(c.env.GFGC_QC_REPORT, { relations });
	c.set("DB", db);
	await next();
});

app.get("/api/health", (c) => c.json({ ok: true, health: "Active" }));


app.post("/api/auth", zValidator('json', signInSchema), authSignInHandler)


app.use("*", authMiddleware)
app.get("/api/auth/me", authMeHandler)
app.route("/api/programme", programme)
app.route("/api/report", reportRoute)
export default app;
