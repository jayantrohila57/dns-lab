import { createFileRoute } from '@tanstack/react-router'
import { ZoneDetailPage } from '@/pages/zones/zone-detail-page'

export const Route = createFileRoute('/zones/$zone/')({
  component: ZoneDetailPage,
})
