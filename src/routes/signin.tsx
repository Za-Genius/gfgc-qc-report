import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '../lib/auth'
import { queryClient } from '../lib/queryClient'
import { SignInPage } from '../pages/SignInPage'

export const Route = createFileRoute('/signin')({
  beforeLoad: async () => {
    // Already signed in? Skip straight to the dashboard.
    const user = await queryClient.ensureQueryData(sessionQueryOptions)
    if (user) {
      throw redirect({ to: '/' })
    }
  },
  component: SignInPage,
})
