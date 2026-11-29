'use client'

import type * as React from 'react'
import { EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import type { NumberFormat } from '@/components/dashboardcn/lib/format'
import { ChartTooltipProvider, ChartTooltipRow } from '@/components/dashboardcn/ui/chart-tooltip'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { TickBar } from '@/components/dashboardcn/ui/tick-bar'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface TickKpiMetric {
  label: string
  value: number
  max: number
  format?: NumberFormat
  currency?: string
  unit?: string
  color?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  /** Hover detail; auto-generated from label and value when omitted. */
  tooltip?: string
}

export interface TickKpiCardProps extends React.ComponentProps<'div'> {
  metrics: TickKpiMetric[]
  segments?: number
  compact?: boolean
  embedded?: boolean
}

const defaultColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

function TickKpiTile({
  metric,
  index,
  segments,
  compact,
  embedded,
}: {
  metric: TickKpiMetric
  index: number
  segments: number
  compact: boolean
  embedded: boolean
}) {
  const color = metric.color ?? defaultColors[index % defaultColors.length]
  const options = { format: metric.format, currency: metric.currency }
  const tooltip =
    metric.tooltip ??
    (metric.max === 1
      ? `${metric.label}: ${metric.value >= metric.max ? 'Passing probe' : 'Failing probe'}`
      : `${metric.label}: ${metric.value} of ${metric.max}${metric.unit ? ` ${metric.unit}` : ''}`)

  return (
    <ChartTooltipRow
      content={tooltip}
      data-slot="tick-kpi-metric"
      className={cn(
        'flex min-w-0 flex-col',
        embedded
          ? 'flex-1 justify-center gap-1.5 pt-2 first:pt-0 not-first:border-t not-first:border-border/50'
          : 'bg-card gap-4 p-5',
        !embedded && 'flex-[1_1_14rem]',
      )}
    >
      <div className="flex items-center gap-2">
        {metric.icon ? (
          <span
            className={cn(
              'text-muted-foreground shrink-0 [&>svg]:size-3.5',
              !embedded &&
                'bg-muted/50 flex size-9 items-center justify-center rounded-lg border [&>svg]:size-4',
              embedded && 'size-4',
            )}
          >
            {metric.icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate text-xs font-medium sm:text-sm">
          {metric.label}
        </span>
        {metric.action ? <span className="shrink-0">{metric.action}</span> : null}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <MetricValue
          value={metric.value}
          {...options}
          className={cn(
            'font-semibold tracking-tight',
            compact || embedded ? 'text-lg' : 'text-2xl',
          )}
        />
        <span className="text-muted-foreground text-xs tabular-nums sm:text-sm">
          of{' '}
          <MetricValue
            value={metric.max}
            {...options}
            suffix={metric.unit ? ` ${metric.unit}` : undefined}
          />
        </span>
      </div>
      <TickBar
        className={compact || embedded ? 'h-3' : 'h-5'}
        color={color}
        max={metric.max}
        segments={segments}
        value={metric.value}
      />
    </ChartTooltipRow>
  )
}

function TickKpiCard({
  metrics,
  segments = 40,
  compact = false,
  embedded = false,
  className,
  ...props
}: TickKpiCardProps) {
  const seg = compact || embedded ? Math.min(segments, 12) : segments

  const body = (
    <ChartTooltipProvider>
      <div
        className={cn(
          embedded
            ? 'flex min-h-0 flex-1 flex-col justify-evenly'
            : 'bg-border flex flex-wrap gap-px',
        )}
      >
        {metrics.map((metric, index) => (
          <TickKpiTile
            compact={compact}
            embedded={embedded}
            index={index}
            key={metric.label}
            metric={metric}
            segments={seg}
          />
        ))}
      </div>
    </ChartTooltipProvider>
  )

  return (
    <EmbeddedBlockRoot
      className={cn('h-full w-full', !embedded && 'overflow-hidden py-0', className)}
      embedded={embedded}
      slot="tick-kpi-card"
      {...props}
    >
      {embedded ? body : <CardContent className="px-0">{body}</CardContent>}
    </EmbeddedBlockRoot>
  )
}

export { TickKpiCard }
