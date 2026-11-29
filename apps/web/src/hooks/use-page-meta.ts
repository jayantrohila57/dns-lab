import { useMatches, useParams } from '@tanstack/react-router'
import type { AppRouteMeta } from '@/lib/route-meta'

export type PageMetaResult = {
  title: string
  description: string
}

export function usePageMeta(): PageMetaResult {
  const matches = useMatches()
  const params = useParams({ strict: false })

  const matchWithMeta = [...matches].reverse().find((m) => m.staticData?.meta)
  const meta = matchWithMeta?.staticData?.meta as AppRouteMeta | undefined

  if (!meta) {
    return { title: 'DNS Manager', description: '' }
  }

  if (meta.breadcrumbParam === 'zone' && params.zone) {
    const zoneLabel = decodeURIComponent(params.zone)
    return {
      title: zoneLabel,
      description: meta.description,
    }
  }

  return {
    title: meta.title,
    description: meta.description,
  }
}
