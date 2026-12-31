import type { FormikErrors, FormikTouched } from 'formik'

/**
 * The message to render under a form control.
 *
 * Formik collects errors on every change, so they are only surfaced once
 * the field has been touched — either by blurring it or by the submit
 * attempt that marks the whole form touched.
 */
export function fieldError<V extends object>(
	name: keyof V,
	touched: FormikTouched<V>,
	errors: FormikErrors<V>,
): string | null {
	// Read through `unknown`: an error can also be a nested record, and
	// this helper only ever wants the plain string Formik renders.
	const message: unknown = errors[name]
	const isTouched: unknown = touched[name]
	return isTouched && typeof message === 'string' ? message : null
}

/**
 * A cross-field rule (see `reportSchema`) can only be reported under a
 * path Formik already uses for a record of per-item errors, such as
 * `answers` or `texts`. Formik types those as records, so read the value
 * back as the single string it actually is at runtime.
 */
export function formLevelError(value: unknown): string | null {
	return typeof value === 'string' ? value : null
}
