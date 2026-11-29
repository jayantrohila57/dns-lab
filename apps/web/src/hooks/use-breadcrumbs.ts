import { useMatches, useParams } from '@tanstack/react-router'
import type { AppRouteMeta } from '@/lib/route-meta'
import { zoneFqdnFromRouteParam } from '@/lib/zones/zone-fqdn'

export type BreadcrumbItem = {
  label: string
  /** Omitted on the current (last) crumb. */
  to?: string
}

export function useBreadcrumbs(): BreadcrumbItem[] {
  const matches = useMatches()
  const params = useParams({ strict: false })
  const crumbs: BreadcrumbItem[] = []

  for (const match of matches) {
    const meta = match.staticData?.meta as AppRouteMeta | undefined
    if (!meta) {
      continue
    }

    let label = meta.breadcrumb ?? meta.title
    if (meta.breadcrumbParam === 'zone' && params.zone) {
      label = zoneFqdnFromRouteParam(params.zone)
    }

    crumbs.push({ label, to: match.pathname })
  }

  const deduped = crumbs.filter(
    (crumb, index) => index === 0 || crumb.label !== crumbs[index - 1]?.label,
  )

  if (deduped.length < 2) {
    return []
  }

  return deduped.map((crumb, index) => ({
    label: crumb.label,
    to: index === deduped.length - 1 ? undefined : crumb.to,
  }))
}
