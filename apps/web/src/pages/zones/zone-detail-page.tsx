import { useParams } from '@tanstack/react-router'
import { PageLayout } from '@/components/page-layout'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function ZoneDetailPage() {
  const { zone } = useParams({ strict: false })
  const title = decodeURIComponent(zone ?? '')
  return (
    <PageLayout
      {...appPageLayoutProps}
      description={pageMeta.zoneDetail.description}
      title={title}
    />
  )
}
