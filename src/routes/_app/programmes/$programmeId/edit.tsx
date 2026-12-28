import { createFileRoute, redirect } from '@tanstack/react-router'
import { requireAdmin } from '../../../../lib/auth'
import { getProgramme } from '../../../../lib/sample-data'
import { EditProgrammePage } from '../../../../pages/EditProgrammePage'

export const Route = createFileRoute('/_app/programmes/$programmeId/edit')({
  beforeLoad: ({ params }) => {
    requireAdmin()
    if (!getProgramme(Number(params.programmeId))) {
      throw redirect({ to: '/programmes' })
    }
  },
  component: EditProgrammePage,
})
