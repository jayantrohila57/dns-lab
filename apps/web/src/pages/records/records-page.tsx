import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function RecordsPage() {
  const { title, description } = pageMeta.records
  return <PageLayout description={description} title={title} />
}
