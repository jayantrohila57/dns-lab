import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function ZonesPage() {
  const { title, description } = pageMeta.zones
  return <PageLayout description={description} title={title} />
}
