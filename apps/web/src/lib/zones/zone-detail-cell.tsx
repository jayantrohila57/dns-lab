import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type ZoneDetailCellTextProps = {
  children: ReactNode
  title?: string
  mono?: boolean
  muted?: boolean
  className?: string
}

/** Truncated table cell text (`table-fixed` + `max-w-0` on the parent cell). */
export function ZoneDetailCellText({
  children,
  title,
  mono,
  muted,
  className,
}: ZoneDetailCellTextProps) {
  return (
    <div className="min-w-0 max-w-full">
      <span
        className={cn(
          'block truncate text-xs',
          mono && 'font-mono',
          muted && 'text-muted-foreground',
          className,
        )}
        title={title}
      >
        {children}
      </span>
    </div>
  )
}
