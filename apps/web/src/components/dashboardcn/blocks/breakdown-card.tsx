'use client'

import type * as React from 'react'
import type { NumberFormat } from '@/components/dashboardcn/lib/format'
import { DeltaBadge } from '@/components/dashboardcn/ui/delta-badge'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface BreakdownCardItem {
  name: string
  value: number
  /** Any CSS color for the bar. Defaults to chart-1 through chart-5 in order. */
  color?: string
}

export interface BreakdownCardProps extends React.ComponentProps<typeof Card> {
  title: string
  /** Slot in the top-right corner, e.g. a menu button. */
  action?: React.ReactNode
  items: BreakdownCardItem[]
  /** Headline total. Defaults to the sum of the items. */
  total?: number
  /** Fractional change vs the prior period, e.g. 0.15 for +15%. */
  delta?: number
  /** Treat a decrease as good. */
  invertDelta?: boolean
  format?: NumberFormat
  currency?: string
  /** Bars fill relative to this. Defaults to the total. */
  max?: number
  /** Fill the bars with diagonal stripes or a solid color. */
  pattern?: 'hatched' | 'solid'
  compact?: boolean
}

const defaultColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

/** A total with delta and a list of contributors, each with a value and a hatched bar showing its share. */
function BreakdownCard({
  title,
  action,
  items,
  total,
  delta,
  invertDelta,
  format = 'currency',
  currency = 'USD',
  max,
  pattern = 'hatched',
  compact = false,
  className,
  ...props
}: BreakdownCardProps) {
  const sum = total ?? items.reduce((acc, item) => acc + item.value, 0)
  const scale = max ?? sum

  return (
    <Card
      data-slot="breakdown-card"
      className={cn('h-full min-w-0 gap-0 py-0', className)}
      {...props}
    >
      <CardHeader className={cn('border-b [.border-b]:pb-2', compact ? 'py-2' : 'py-3')}>
        <CardTitle className={compact ? 'text-xs' : 'text-sm'}>{title}</CardTitle>
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardContent className={cn('flex flex-col', compact ? 'gap-2.5 py-2.5' : 'gap-4 py-3')}>
        <div className="flex flex-wrap items-center gap-2">
          <MetricValue
            value={sum}
            format={format}
            currency={currency}
            maximumFractionDigits={0}
            className={cn(
              'font-semibold tracking-tight',
              compact ? 'text-lg' : 'text-2xl sm:text-3xl',
            )}
          />
          {delta !== undefined ? (
            <DeltaBadge
              delta={delta}
              invert={invertDelta}
              variant="soft"
              className="rounded-full px-2 py-1"
            />
          ) : null}
        </div>
        <ul
          className={cn(
            'flex flex-col border-t',
            compact ? 'gap-2.5 pt-2.5' : 'gap-4 pt-4 sm:gap-5',
          )}
        >
          {items.map((item, index) => {
            const color = item.color ?? defaultColors[index % defaultColors.length]
            const fraction = Math.min(1, Math.max(0, item.value / (scale || 1)))
            return (
              <li
                key={item.name}
                data-slot="breakdown-card-item"
                className={cn('flex flex-col', compact ? 'gap-1' : 'gap-2')}
              >
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="text-muted-foreground min-w-0 truncate">{item.name}</span>
                  <MetricValue
                    value={item.value}
                    format={format}
                    currency={currency}
                    maximumFractionDigits={0}
                    className="shrink-0 font-semibold"
                  />
                </div>
                <div
                  role="progressbar"
                  aria-label={item.name}
                  aria-valuemin={0}
                  aria-valuemax={scale}
                  aria-valuenow={item.value}
                  className={cn(
                    'bg-muted w-full overflow-hidden rounded-full',
                    compact ? 'h-1.5' : 'h-2.5',
                  )}
                >
                  <div
                    data-pattern={pattern}
                    className="h-full rounded-full transition-[width]"
                    style={{
                      width: `${fraction * 100}%`,
                      backgroundColor:
                        pattern === 'hatched'
                          ? `color-mix(in oklab, ${color} 35%, transparent)`
                          : color,
                      backgroundImage:
                        pattern === 'hatched'
                          ? `repeating-linear-gradient(135deg, ${color} 0 2px, transparent 2px 5px)`
                          : undefined,
                    }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

export { BreakdownCard }
