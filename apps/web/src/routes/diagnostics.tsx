import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { DiagnosticsPage } from '@/pages/diagnostics/diagnostics-page'

export const Route = createFileRoute('/diagnostics')({
  staticData: { meta: pageMeta.diagnostics },
  component: DiagnosticsPage,
})
