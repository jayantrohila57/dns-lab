import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function DiagnosticsPage() {
  const { title, description } = pageMeta.diagnostics
  return <PageLayout {...appPageLayoutProps} description={description} title={title} />
}
