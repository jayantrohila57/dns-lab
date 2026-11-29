'use client'

import { TrendingDown, TrendingUp } from 'lucide-react'
import type * as React from 'react'

import { EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import { formatNumber, type NumberFormat } from '@/components/dashboardcn/lib/format'
import { ChartTooltipProvider, ChartTooltipRow } from '@/components/dashboardcn/ui/chart-tooltip'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { RadialGauge } from '@/components/dashboardcn/ui/radial-gauge'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface RingKpiMetric {
  label: string
  value: number
  /** Previous value, shown as "up from" or "down from". */
  previous?: number
  /** Ring fill from 0 to 100. Defaults to value as a share of max. */
  progress?: number
  /** Upper bound used to fill the ring when progress is not given. */
  max?: number
  format?: NumberFormat
  currency?: string
  /** Suffix after the number, e.g. "ms" or "req/s". */
  unit?: string
  /** Treat a decrease as good (latency, errors). */
  invertDelta?: boolean
  /** Any CSS color for the ring when there is no delta coloring. */
  color?: string
  /** Slot in the top-right corner, e.g. a menu button. */
  action?: React.ReactNode
  tooltip?: string
}

export interface RingKpiCenterSummary {
  label: string
  value: number
  format?: NumberFormat
  currency?: string
}

export interface RingKpiCardProps extends React.ComponentProps<'div'> {
  metrics: RingKpiMetric[]
  compact?: boolean
  embedded?: boolean
  /** Headline above embedded tiles (e.g. total records). */
  centerSummary?: RingKpiCenterSummary
}

const defaultColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

function RingKpiValue({
  metric,
  value,
  className,
  ...props
}: {
  metric: RingKpiMetric
  value: number
  className?: string
} & React.ComponentProps<'span'>) {
  return (
    <MetricValue
      value={value}
      format={metric.format}
      currency={metric.currency}
      maximumFractionDigits={metric.format ? undefined : 1}
      suffix={metric.unit ? ` ${metric.unit}` : undefined}
      className={className}
      {...props}
    />
  )
}

function RingKpiTile({
  metric,
  index,
  compact,
  embedded,
  split,
}: {
  metric: RingKpiMetric
  index: number
  compact: boolean
  embedded: boolean
  split: boolean
}) {
  const direction =
    metric.previous === undefined || metric.previous === metric.value
      ? 'flat'
      : metric.value > metric.previous
        ? 'up'
        : 'down'
  const positive =
    direction === 'flat' ? null : (direction === 'up') !== Boolean(metric.invertDelta)
  const deltaColor = positive === false ? 'var(--color-red-500)' : 'var(--color-emerald-500)'
  const ringColor = metric.color ?? defaultColors[index % defaultColors.length]
  const gaugeColor = metric.previous !== undefined && direction !== 'flat' ? deltaColor : ringColor
  const progress = metric.progress ?? (metric.max ? (metric.value / metric.max) * 100 : 0)
  const Icon = direction === 'down' ? TrendingDown : TrendingUp

  const gaugeSize = split ? 72 : compact || embedded ? 36 : 40
  const gaugeThickness = split ? 5 : compact || embedded ? 3.5 : 4
  const tooltip =
    metric.tooltip ??
    `${metric.label}: ${formatNumber(metric.value, { format: metric.format, currency: metric.currency, maximumFractionDigits: 0 })} — ${formatNumber(progress / 100, { format: 'percent', maximumFractionDigits: 0 })} of total`

  return (
    <ChartTooltipRow
      content={tooltip}
      data-slot="ring-kpi-metric"
      className={cn(
        'flex min-w-0 flex-col',
        split && 'flex flex-1 items-center justify-center gap-2.5 px-2 py-1 text-center',
        embedded &&
          !split &&
          'flex-1 justify-center gap-2 pt-2 first:pt-0 not-first:border-t not-first:border-border/50',
        !embedded && 'bg-card min-w-0 flex-[1_1_13rem] gap-4 p-5',
      )}
    >
      <div
        className={cn(
          'flex w-full items-center gap-2',
          split ? 'justify-center' : 'justify-between',
        )}
      >
        <span
          className={cn(
            'text-muted-foreground truncate',
            compact || embedded ? 'text-xs' : 'text-sm',
          )}
        >
          {metric.label}
        </span>
        {metric.action ? <span className="shrink-0">{metric.action}</span> : null}
      </div>
      <div
        className={cn(
          'flex items-center',
          split ? 'flex-col gap-2' : compact || embedded ? 'gap-2.5' : 'gap-3',
        )}
      >
        <RadialGauge
          color={gaugeColor}
          gap={7}
          segments={split ? 18 : 14}
          size={gaugeSize}
          sweep={360}
          thickness={gaugeThickness}
          value={progress}
        />
        <RingKpiValue
          metric={metric}
          value={metric.value}
          className={cn(
            'truncate font-semibold tracking-tight',
            split ? 'text-2xl' : compact || embedded ? 'text-lg' : 'text-2xl',
          )}
        />
      </div>
      {split || metric.progress !== undefined ? (
        <span className="text-muted-foreground text-[11px] tabular-nums">
          {formatNumber(progress / 100, { format: 'percent', maximumFractionDigits: 0 })} of total
        </span>
      ) : null}
      {!split && metric.previous !== undefined ? (
        <span
          data-direction={direction}
          data-positive={positive}
          className={cn(
            'text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs',
            positive === true &&
              '[&_[data-accent]]:text-emerald-600 dark:[&_[data-accent]]:text-emerald-400',
            positive === false &&
              '[&_[data-accent]]:text-red-600 dark:[&_[data-accent]]:text-red-400',
          )}
        >
          {direction !== 'flat' ? (
            <Icon data-accent="" className="size-3.5" aria-hidden="true" />
          ) : null}
          {direction === 'flat' ? 'unchanged from' : direction === 'up' ? 'up from' : 'down from'}{' '}
          <RingKpiValue
            metric={metric}
            value={metric.previous}
            data-accent=""
            className="font-medium"
          />
        </span>
      ) : null}
    </ChartTooltipRow>
  )
}

/** KPI tiles with segmented rings beside each value; supports an optional delta vs a previous value. */
function RingKpiCard({
  metrics,
  compact = false,
  embedded = false,
  centerSummary,
  className,
  ...props
}: RingKpiCardProps) {
  const splitEmbedded = embedded && metrics.length <= 2
  const metricsGrid = (
    <div
      className={cn(
        embedded && splitEmbedded && 'flex min-h-0 flex-1 flex-row divide-x divide-border/50',
        embedded && !splitEmbedded && 'flex min-h-0 flex-1 flex-col justify-evenly',
        !embedded && 'bg-border flex flex-wrap gap-px',
      )}
    >
      {metrics.map((metric, index) => (
        <RingKpiTile
          compact={compact}
          embedded={embedded}
          index={index}
          key={metric.label}
          metric={metric}
          split={splitEmbedded}
        />
      ))}
    </div>
  )

  return (
    <EmbeddedBlockRoot
      className={cn('h-full w-full', embedded && 'flex min-h-0 flex-1 flex-col', className)}
      embedded={embedded}
      slot="ring-kpi-card"
      {...props}
    >
      <ChartTooltipProvider>
        {embedded ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {centerSummary ? (
              <ChartTooltipRow
                className="flex shrink-0 flex-col items-center gap-0.5 border-b border-border/50 pb-3"
                content={`${centerSummary.label}: ${formatNumber(centerSummary.value, {
                  format: centerSummary.format ?? 'number',
                  currency: centerSummary.currency,
                  maximumFractionDigits: 0,
                })} across loaded zones`}
              >
                <span className="text-muted-foreground text-xs">{centerSummary.label}</span>
                <MetricValue
                  className="text-2xl font-semibold tracking-tight"
                  currency={centerSummary.currency}
                  format={centerSummary.format ?? 'number'}
                  value={centerSummary.value}
                />
              </ChartTooltipRow>
            ) : null}
            {metricsGrid}
          </div>
        ) : (
          <CardContent className="overflow-hidden px-0 py-0">{metricsGrid}</CardContent>
        )}
      </ChartTooltipProvider>
    </EmbeddedBlockRoot>
  )
}

export { RingKpiCard }
