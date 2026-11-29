import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { OverviewPage } from '@/pages/overview/overview-page'

export const Route = createFileRoute('/')({
  staticData: { meta: pageMeta.overview },
  component: OverviewPage,
})
