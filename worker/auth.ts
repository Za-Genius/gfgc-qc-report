import type { Context } from 'hono';
import { scrypt, timingSafeEqual } from 'node:crypto';
import type { AppDb, Env } from './index.ts';
import type { SignInPayload } from './auth.type.ts';
import { getCookie, setCookie } from 'hono/cookie';
import { defineMiddleware } from 'hono/handler';
import { HTTPException } from 'hono/http-exception';

type CreateUserInput = {
	in: {
		json: SignInPayload
	}
	out: {
		json: SignInPayload
	}
}


const COOKIE_NAME = "__host-gfgc_qc_report_session"

export const authSignInHandler = async (c: Context<{ Bindings: Env; Variables: { DB: AppDb } }, any, CreateUserInput>) => {
	const body = c.req.valid('json')
	const email = body.email
	const user = await c.var.DB.query.users.findFirst({
		where: {
			email
		}
	})
	if (!user) {
		return c.json({ message: "Oops! It seems you entered something wrong" }, 400, { "Content-Type": "application/json" })
	}
	// console.log({ user })
	const hashPass = user.passwordHash
	const isVerified = await verifyPass(body.password, hashPass)
	if (!isVerified) {
		return c.json({ message: "Oops! Invalid credentials" }, 400, { "Content-Type": "application/json" })
	}
	const userId = user.id

	const token = generateSessionToken()
	const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365

	try {
		const sessionId = await hashSessionToken(token)
		setCookie(c, COOKIE_NAME, token, {
			httpOnly: true,
			sameSite: "Lax",
			path: "/",
			maxAge: 60 * 60 * 24 * 365,
			secure: true,
			expires: new Date(expiresAt * 1000)
		})
		console.log({ token, sessionId, userId })
		await c.env.GFGC_QC_AUTH_SESSION.put(sessionId, userId.toString())
	} catch (error: any) {
		console.error(error)
		throw new HTTPException(500, { message: "Something went wrong!" })
	}
	return c.json({ message: "Login successful" })
}

/**
 * GET /api/auth/me — the signed-in user behind the session cookie.
 * Registered behind `authMiddleware`, so a missing/expired session has
 * already been turned into a 401 by the time this runs.
 */
export const authMeHandler = async (c: Context<{ Bindings: Env; Variables: { DB: AppDb, userId: number } }>) => {
	const user = await c.var.DB.query.users.findFirst({
		where: { id: c.var.userId },
		columns: { id: true, name: true, email: true, isSuper: true }
	})
	if (!user) {
		throw new HTTPException(401, { message: "Invalid or expired session" })
	}
	return c.json({ message: "session resource fetched successfully", data: user })
}

const derive = (password: string, salt: Buffer) =>
	new Promise<Buffer>((resolve, reject) =>
		scrypt(password, salt, 64, { N: 16384, r: 8, p: 5 }, (err, key) =>
			err ? reject(err) : resolve(key)));

// const hashPass = async (passText: string) => {
// 	const salt = randomBytes(16)
// 	const key = await derive(passText, salt)
// 	return `${salt.toString("hex")}:${key.toString("hex")}`;
// }

const verifyPass = async (passText: string, hashPass: string) => {
	const [salt, key] = hashPass.split(":")
	const actual = await derive(passText, Buffer.from(salt, "hex"));
	return timingSafeEqual(actual, Buffer.from(key, "hex"));
}


const generateSessionToken = () => {
	const bytes = crypto.getRandomValues(
		new Uint8Array(32)
	)
	return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("")
}

export const hashSessionToken = async (token: string) => {
	const data = new TextEncoder().encode(token);
	const hash = await crypto.subtle.digest("SHA-256", data)

	return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("")
}

export const authMiddleware = defineMiddleware<{ Bindings: Env; Variables: { DB: AppDb, userId: number } }>(
	async (c, next) => {

		const token = getCookie(c, COOKIE_NAME)
		if (!token) {
			throw new HTTPException(401, { message: "Session not found!" })
		}
		let sessionId: string

		try {
			sessionId = await hashSessionToken(token)
		} catch (error) {
			console.error("Session hashing failed:", error)

			throw new HTTPException(500, {
				message: "Unable to validate session",
			})
		}

		const userId = await c.env.GFGC_QC_AUTH_SESSION.get(sessionId)

		if (!userId) {
			throw new HTTPException(401, {
				message: "Invalid or expired session",
			})
		}

		c.set("userId", +userId)

		await next()
	})
