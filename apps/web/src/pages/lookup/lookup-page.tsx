import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function LookupPage() {
  const { title, description } = pageMeta.lookup
  return <PageLayout {...appPageLayoutProps} description={description} title={title} />
}
