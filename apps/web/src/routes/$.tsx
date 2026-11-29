import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { NotFoundPage } from '@/pages/not-found/not-found-page'

export const Route = createFileRoute('/$')({
  staticData: { meta: pageMeta.notFound },
  component: NotFoundPage,
})
