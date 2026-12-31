import { createFileRoute } from '@tanstack/react-router'
import { requireAdmin } from '../../../../lib/auth'
import { EditProgrammePage } from '../../../../pages/EditProgrammePage'

export const Route = createFileRoute('/_app/programmes/$programmeId/edit')({
  beforeLoad: requireAdmin,
  component: EditProgrammePage,
})
