import { AlertCircle, AlertTriangle, Info } from 'lucide-react'
import type { OverviewPageBanner } from '@/lib/overview/overview-page-state'
import { cn } from '@/lib/utils'

type OverviewPageBannerProps = {
  banner: OverviewPageBanner
  className?: string
}

/** Single-line status rail with fixed height so the grid below never jumps. */
export function OverviewPageBannerView({ banner, className }: OverviewPageBannerProps) {
  const visible = banner.kind !== 'none'

  const Icon =
    banner.kind === 'critical' ? AlertCircle : banner.kind === 'degraded' ? AlertTriangle : Info

  const tone =
    banner.kind === 'critical'
      ? 'text-destructive'
      : banner.kind === 'degraded'
        ? 'text-amber-600 dark:text-amber-500'
        : 'text-muted-foreground'

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        'flex w-full shrink-0 items-center overflow-hidden transition-[height] duration-200',
        visible ? 'h-9' : 'h-0',
        className,
      )}
      role={visible ? 'status' : undefined}
    >
      {visible ? (
        <p className={cn('flex min-w-0 items-center gap-2 truncate text-xs', tone)}>
          <Icon aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate font-medium">{banner.title}</span>
          {banner.description ? (
            <span className="text-muted-foreground hidden font-normal sm:inline">
              — {banner.description}
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  )
}
