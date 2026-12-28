import { createFileRoute } from '@tanstack/react-router'
import { requireAdmin } from '../../../lib/auth'
import { ProgrammeFormPage } from '../../../pages/ProgrammeFormPage'

export const Route = createFileRoute('/_app/programmes/new')({
  beforeLoad: requireAdmin,
  component: ProgrammeFormPage,
})
