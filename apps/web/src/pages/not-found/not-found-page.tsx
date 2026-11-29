import { Link } from '@tanstack/react-router'
import { PageLayout } from '@/components/page-layout'
import { Button } from '@/components/ui/button'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'

export function NotFoundPage() {
  const { title, description } = pageMeta.notFound
  return (
    <PageLayout {...appPageLayoutProps} description={description} title={title}>
      <Button render={<Link to="/" />} type="button" variant="outline">
        Back to Overview
      </Button>
    </PageLayout>
  )
}
