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
      className={cn('inline-flex items-center gap-1.5 text-xs font-normal tabular-nums', className)}
    >
      <Clock aria-hidden className="size-3.5 shrink-0" />
      <span>Updated</span>
      <span>{formatRefreshTime(updatedAt)}</span>
    </span>
  )
}
