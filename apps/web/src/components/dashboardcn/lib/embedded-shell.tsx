import type * as React from 'react'
import { Card, CardContent, CardPanel } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** When embedded in OverviewMetricCard, render a plain div — no nested Card chrome. */
export function EmbeddedBlockRoot({
  embedded,
  slot,
  className,
  children,
  ...props
}: {
  embedded?: boolean
  slot: string
  className?: string
  children: React.ReactNode
} & Omit<React.ComponentProps<'div'>, 'children'>) {
  if (embedded) {
    return (
      <div className={cn('w-full min-w-0', className)} data-slot={slot} {...props}>
        {children}
      </div>
    )
  }
  return (
    <Card className={className} data-slot={slot} {...props}>
      {children}
    </Card>
  )
}

export function EmbeddedBlockBody({
  embedded,
  className,
  children,
  usePanel = false,
}: {
  embedded?: boolean
  className?: string
  children: React.ReactNode
  /** Use CardPanel (Coss) instead of CardContent when not embedded */
  usePanel?: boolean
}) {
  if (embedded) {
    return <div className={cn('w-full', className)}>{children}</div>
  }
  const Body = usePanel ? CardPanel : CardContent
  return <Body className={className}>{children}</Body>
}
