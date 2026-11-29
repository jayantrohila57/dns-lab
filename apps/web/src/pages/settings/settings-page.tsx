import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function SettingsPage() {
  const { title, description } = pageMeta.settings
  return <PageLayout {...appPageLayoutProps} description={description} title={title} />
}
