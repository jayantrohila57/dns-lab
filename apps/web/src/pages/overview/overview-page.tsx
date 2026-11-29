import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function OverviewPage() {
  const { title, description } = pageMeta.overview
  return <PageLayout description={description} title={title} />
}
