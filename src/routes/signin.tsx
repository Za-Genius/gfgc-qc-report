import { createFileRoute, redirect } from '@tanstack/react-router'
import { getSession } from '../lib/auth'
import { SignInPage } from '../pages/SignInPage'

export const Route = createFileRoute('/signin')({
  beforeLoad: () => {
    // Already signed in? Skip straight to the dashboard.
    if (getSession()) {
      throw redirect({ to: '/' })
    }
  },
  component: SignInPage,
})
