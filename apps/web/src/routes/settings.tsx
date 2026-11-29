import { createFileRoute } from '@tanstack/react-router'
import { pageMeta } from '@/lib/route-meta'
import { SettingsPage } from '@/pages/settings/settings-page'

export const Route = createFileRoute('/settings')({
  staticData: { meta: pageMeta.settings },
  component: SettingsPage,
})
