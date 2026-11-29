import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function RecordsPage() {
  const { title, description } = pageMeta.records
  return <PageLayout {...appPageLayoutProps} description={description} title={title} />
}
