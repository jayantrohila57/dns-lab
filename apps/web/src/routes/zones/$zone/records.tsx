import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { ZoneRecordsPage } from '@/pages/zones/zone-records-page'

export const Route = createFileRoute('/zones/$zone/records')({
  staticData: { meta: pageMeta.zoneRecords },
  component: ZoneRecordsPage,
})
