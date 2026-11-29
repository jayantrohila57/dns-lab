import { PageLayout } from '@/components/page-layout'
import { pageMeta } from '@/lib/route-meta'

export function SettingsPage() {
  const { title, description } = pageMeta.settings
  return <PageLayout description={description} title={title} />
}
