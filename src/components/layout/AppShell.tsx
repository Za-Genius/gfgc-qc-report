import { Outlet } from '@tanstack/react-router'
import { AppHeader } from './AppHeader'

/**
 * Pathless layout wrapping every authenticated screen: the app header
 * plus the routed page content.
 */
export function AppShell() {
  return (
    <div className="min-h-screen bg-page">
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
