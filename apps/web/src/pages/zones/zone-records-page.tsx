import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function ZoneRecordsPage() {
  const { title, description } = pageMeta.zoneRecords
  return <PageLayout description={description} title={title} />
}
