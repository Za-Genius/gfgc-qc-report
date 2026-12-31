import { useFormik } from 'formik'
import { toFormikValidationSchema } from 'zod-formik-adapter'
import { useRouter } from '@tanstack/react-router'
import { errorMessage } from '../lib/api'
import { useSignIn } from '../lib/queries'
import { signInSchema } from '../lib/schemas'
import { fieldError } from '../lib/form'
import { Alert } from '../components/ui/Alert'
import { Field } from '../components/ui/Field'
import { Input } from '../components/ui/Input'
import { buttonClass } from '../components/ui/buttonStyles'

/** Full-screen purple sign-in card (public route). */
export function SignInPage() {
	const router = useRouter()
	const signIn = useSignIn()

	const formik = useFormik({
		initialValues: { email: '', password: '' },
		validationSchema: toFormikValidationSchema(signInSchema),
		onSubmit: async (values, helpers) => {
			signIn.reset()
			try {
				await signIn.mutateAsync({ email: values.email, password: values.password })
				void router.navigate({ to: '/' })
			} catch {
				// Rendered below from `signIn.error` (the worker's message).
			} finally {
				helpers.setSubmitting(false)
			}
		},
	})
	const errorFor = (name: 'email' | 'password') =>
		fieldError(name, formik.touched, formik.errors)

	return (
		<div className="flex min-h-screen items-center justify-center bg-brand-900 px-4 py-12">
			<div className="w-full max-w-[710px] rounded-2xl bg-white px-8 py-12 shadow-2xl sm:px-10">
				<h1 className="text-4xl font-bold text-ink">GFGC QA/QC</h1>
				<p className="mt-3 text-[17px] text-muted">
					Sign in to submit and view department reports.
				</p>

				<form onSubmit={formik.handleSubmit} noValidate className="mt-8 space-y-7">
					<Field label="Email" htmlFor="signin-email" error={errorFor('email')}>
						<Input
							id="signin-email"
							type="email"
							autoComplete="email"
							required
							{...formik.getFieldProps('email')}
						/>
					</Field>

					<Field label="Password" htmlFor="signin-password" error={errorFor('password')}>
						<Input
							id="signin-password"
							type="password"
							autoComplete="current-password"
							required
							{...formik.getFieldProps('password')}
						/>
					</Field>

					{signIn.isError && <Alert>{errorMessage(signIn.error)}</Alert>}

					<button
						type="submit"
						disabled={formik.isSubmitting}
						className={buttonClass('primary', 'h-14 w-full')}
					>
						{formik.isSubmitting ? 'Signing in…' : 'Sign in'}
					</button>
				</form>
			</div>
		</div>
	)
}
