import { createFileRoute } from '@tanstack/react-router'
import { requireAdmin } from '../../../lib/auth'
import { ProgrammesPage } from '../../../pages/ProgrammesPage'

export const Route = createFileRoute('/_app/programmes/')({
  beforeLoad: requireAdmin,
  component: ProgrammesPage,
})
