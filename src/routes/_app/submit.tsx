import { createFileRoute } from '@tanstack/react-router'
import { SubmitReportPage } from '../../pages/SubmitReportPage'

export const Route = createFileRoute('/_app/submit')({
  component: SubmitReportPage,
})
