import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function ZoneRecordsPage() {
  const { title, description } = pageMeta.zoneRecords
  return <PageLayout {...appPageLayoutProps} description={description} title={title} />
}
