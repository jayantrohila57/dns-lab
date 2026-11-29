import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type HealthStatusBadgeProps = {
  loading?: boolean
  statusWord: string
  statusColor: string
  className?: string
}

export function HealthStatusBadge({
  loading = false,
  statusWord,
  statusColor,
  className,
}: HealthStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-8 items-center gap-1.5 text-xs font-normal tabular-nums',
        className,
      )}
    >
      {loading ? (
        <Loader2 aria-hidden className="text-muted-foreground size-3.5 shrink-0 animate-spin" />
      ) : (
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: statusColor }}
        />
      )}
      <span className="text-foreground">{loading ? 'Checking…' : statusWord}</span>
    </span>
  )
}
