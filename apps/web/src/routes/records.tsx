import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { RecordsPage } from '@/pages/records/records-page'

export const Route = createFileRoute('/records')({
  staticData: { meta: pageMeta.records },
  component: RecordsPage,
})
