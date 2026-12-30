import { DrizzleQueryError } from 'drizzle-orm'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

type MappedError = { message: string; status: ContentfulStatusCode }

export function mapDbError(error: unknown): MappedError | null {
	if (!(error instanceof DrizzleQueryError)) return null

	// The real D1 message is on `cause`, not on the Drizzle error itself
	const reason = error.cause?.message ?? ''

	if (/UNIQUE constraint failed/i.test(reason)) {
		return { message: 'This programme already exists', status: 409 }
	}
	if (/FOREIGN KEY constraint failed/i.test(reason)) {
		return { message: 'A referenced record does not exist', status: 400 }
	}
	if (/NOT NULL constraint failed/i.test(reason)) {
		return { message: 'A required field is missing', status: 400 }
	}
	if (/CHECK constraint failed|D1_TYPE_ERROR/i.test(reason)) {
		return { message: 'A field has an invalid value', status: 400 }
	}
	if (/overloaded|Network connection lost|object to be reset|transient issue/i.test(reason)) {
		return { message: 'Database temporarily unavailable, please try again', status: 503 }
	}

	return { message: 'Database query failed', status: 500 }
}
