import { Clock } from 'lucide-react'
import { formatRefreshTime } from '@/lib/format-datetime'
import { cn } from '@/lib/utils'

type RefreshTimeBadgeProps = {
  updatedAt: Date | null
  className?: string
}

export function RefreshTimeBadge({ updatedAt, className }: RefreshTimeBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-8 items-center gap-1.5 text-xs font-normal tabular-nums',
        className,
      )}
    >
      <Clock aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
      <span className="text-muted-foreground">Updated</span>
      <span className="text-foreground">{formatRefreshTime(updatedAt)}</span>
    </span>
  )
}
