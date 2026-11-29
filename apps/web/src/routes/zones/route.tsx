import { createFileRoute, Outlet } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'

export const Route = createFileRoute('/zones')({
  staticData: { meta: pageMeta.zones },
  component: () => <Outlet />,
})
