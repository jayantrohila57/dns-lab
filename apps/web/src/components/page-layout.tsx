'use client'

import type { ReactNode } from 'react'
import { HealthStatusBadge } from '@/components/health-status-badge'
import { Separator } from '@/components/ui/separator'
import { useInfrastructureHealth } from '@/hooks/use-infrastructure-health'
import { cn } from '@/lib/utils'

type PageLayoutProps = {
  title: string
  description: string
  children?: ReactNode
  /** Extra badges after health (e.g. last updated). */
  details?: ReactNode
  /** Primary sub-header action (e.g. refresh), aligned to the end of the details row. */
  actions?: ReactNode
  className?: string
  /** Tighter page chrome for app pages (title, one-line description, sub-header). */
  dense?: boolean
  /** Show infrastructure health in the sub-header on every page. */
  showHealth?: boolean
  /** Optional row above the page title (e.g. section breadcrumb). */
  headerLeading?: ReactNode
}

export function PageLayout({
  title,
  description,
  children,
  details,
  actions,
  className,
  dense = true,
  showHealth = true,
  headerLeading,
}: PageLayoutProps) {
  const { health, healthLoading } = useInfrastructureHealth()
  const hasSubHeaderMeta = showHealth || Boolean(details || actions)

  return (
    <div
      className={cn(
        'mx-auto flex w-full min-w-0 max-w-none flex-col',
        dense ? 'gap-2' : 'gap-6',
        className,
      )}
    >
      <div className={cn('flex min-w-0 flex-col', dense ? 'gap-1' : 'gap-2')}>
        {headerLeading ? (
          <div className="text-muted-foreground px-0.5 text-xs">{headerLeading}</div>
        ) : null}
        <h2 className={cn('font-semibold tracking-tight', dense ? 'text-2xl' : 'text-3xl')}>
          {title}
        </h2>
        <p
          className={cn(
            'text-muted-foreground max-w-prose',
            dense ? 'text-[11px] leading-tight line-clamp-1' : 'text-sm line-clamp-2',
          )}
          title={description}
        >
          {description}
        </p>
        {hasSubHeaderMeta ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
            <div className="text-muted-foreground flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
              {showHealth ? (
                <HealthStatusBadge
                  loading={healthLoading}
                  statusColor={health.statusColor}
                  statusWord={health.statusWord}
                />
              ) : null}
              {showHealth && details ? (
                <Separator className="h-3.5 shrink-0" orientation="vertical" />
              ) : null}
              {details}
            </div>
            {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
          </div>
        ) : null}
        <div className={cn('px-2 sm:px-3', hasSubHeaderMeta ? 'mt-2' : 'mt-1')}>
          <Separator />
        </div>
      </div>
      {children}
    </div>
  )
}
