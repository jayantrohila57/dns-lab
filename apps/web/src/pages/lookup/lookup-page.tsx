import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function LookupPage() {
  const { title, description } = pageMeta.lookup
  return <PageLayout description={description} title={title} />
}
