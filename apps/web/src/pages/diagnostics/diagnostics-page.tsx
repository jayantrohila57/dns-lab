import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function DiagnosticsPage() {
  const { title, description } = pageMeta.diagnostics
  return <PageLayout description={description} title={title} />
}
