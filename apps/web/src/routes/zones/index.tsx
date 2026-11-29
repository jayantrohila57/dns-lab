import { createFileRoute } from '@tanstack/react-router'
import { ZonesPage } from '@/pages/zones/zones-page'

export const Route = createFileRoute('/zones/')({
  component: ZonesPage,
})
