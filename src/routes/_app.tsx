import { createFileRoute } from '@tanstack/react-router'
import { AppShell } from '../components/layout/AppShell'
import { requireSession } from '../lib/auth'

/**
 * Pathless layout for every signed-in screen: app header + page content.
 * Anonymous visitors are redirected to /signin by beforeLoad.
 */
export const Route = createFileRoute('/_app')({
  beforeLoad: requireSession,
  component: AppShell,
})
