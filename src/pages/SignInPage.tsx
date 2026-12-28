import { useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { signIn } from '../lib/auth'
import { Field } from '../components/ui/Field'
import { Input } from '../components/ui/Input'
import { buttonClass } from '../components/ui/buttonStyles'

/** Full-screen purple sign-in card (public route). */
export function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email || !password) return
    // TODO(api): POST credentials to the auth endpoint, then redirect.
    signIn(email)
    void router.navigate({ to: '/' })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-900 px-4 py-12">
      <div className="w-full max-w-[710px] rounded-2xl bg-white px-8 py-12 shadow-2xl sm:px-10">
        <h1 className="text-4xl font-bold text-ink">GFGC QA/QC</h1>
        <p className="mt-3 text-[17px] text-muted">
          Sign in to submit and view department reports.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <Field label="Email" htmlFor="signin-email">
            <Input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Field label="Password" htmlFor="signin-password">
            <Input
              id="signin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          <button type="submit" className={buttonClass('primary', 'h-14 w-full')}>
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}
