import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { LookupPage } from '@/pages/lookup/lookup-page'

export const Route = createFileRoute('/lookup')({
  staticData: { meta: pageMeta.lookup },
  component: LookupPage,
})
