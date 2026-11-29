import { useMatches, useParams } from '@tanstack/react-router'
import type { AppRouteMeta } from '@/lib/route-meta'

export type BreadcrumbItem = {
  label: string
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
      label = decodeURIComponent(params.zone)
    }

    const isLast = match === matches[matches.length - 1]
    crumbs.push({
      label,
      to: isLast ? undefined : match.pathname,
    })
  }

  const deduped = crumbs.filter(
    (crumb, index) => index === 0 || crumb.label !== crumbs[index - 1]?.label,
  )

  // The header title is the current page; breadcrumbs are ancestors only.
  if (deduped.length < 2) {
    return []
  }

  return deduped
    .slice(0, -1)
    .filter((crumb): crumb is BreadcrumbItem & { to: string } => Boolean(crumb.to))
}
