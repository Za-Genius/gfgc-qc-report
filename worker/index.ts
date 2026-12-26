import { Hono } from "hono";
import programme from "./programme.route";
import { drizzle, DrizzleD1Database } from "drizzle-orm/d1";
import { relations } from './db/relation'
export interface Env {
	gfgc_qc_report: D1Database;
}


// export default {
// 	async fetch(request: Request, env: Env) {
// 		const db = drizzle(env.gfgc_qc_report);
// 	},
// };
type AppDb = DrizzleD1Database<typeof relations>

const app = new Hono<{ Bindings: Env; Variables: { DB: AppDb } }>();

app.use('*', async (c, next) => {
	const db = drizzle(c.env.gfgc_qc_report, { relations });
	c.set("DB", db);
	await next();
});


app.get("/api/health", (c) => c.json({ ok: true, health: "Active" }));


app.route("programme", programme)
export default app;
