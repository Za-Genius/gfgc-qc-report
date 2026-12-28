import { Hono } from "hono";
import programme from "./programme.route.ts";
import { drizzle, DrizzleD1Database } from "drizzle-orm/d1";
import { relations } from './db/relation.ts'
import { authMiddleware, authSignInHandler } from "./auth.ts";
import { zValidator } from "@hono/zod-validator";
import { signInSchema } from "./auth.type.ts";

export interface Env {
	GFGC_QC_REPORT: D1Database;
	GFGC_QC_AUTH_SESSION: KVNamespace;
}

export type AppDb = DrizzleD1Database<typeof relations>

const app = new Hono<{ Bindings: Env; Variables: { DB: AppDb } }>();

app.use('*', async (c, next) => {
	const db = drizzle(c.env.GFGC_QC_REPORT, { relations });
	c.set("DB", db);
	await next();
});

app.get("/api/health", (c) => c.json({ ok: true, health: "Active" }));


app.post("/api/auth", zValidator('json', signInSchema), authSignInHandler)


app.use("*", authMiddleware)
app.route("/api/programme", programme)
export default app;
