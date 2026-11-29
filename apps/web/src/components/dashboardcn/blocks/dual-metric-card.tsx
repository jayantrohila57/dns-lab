'use client'

import { ChevronDown, Info } from 'lucide-react'
import * as React from 'react'
import { formatNumber, type NumberFormat } from '@/components/dashboardcn/lib/format'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { TickBar } from '@/components/dashboardcn/ui/tick-bar'
import { Button } from '@/components/ui/button'
import { EmbeddedBlockBody, EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import { CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export interface DualMetricCardMetric {
  label: string
  value: number
  format?: NumberFormat
  currency?: string
  /** Bar fill from 0 to 100. Defaults to the metric's share of the total across all metrics. */
  progress?: number
  /** Show the metric's share of the total as a badge next to the value. */
  showShare?: boolean
  /** "ticks" draws a tick bar, "bar" a continuous bar. */
  meter?: 'ticks' | 'bar'
  /** Any CSS color. Defaults to chart-1 through chart-5 in order. */
  color?: string
  /** A supporting fact under the meter, e.g. { label: "Top source", value: "LinkedIn" }. */
  detail?: {
    label: string
    value: React.ReactNode
    /** Shown in a tooltip behind an info icon next to the label. */
    description?: string
  }
}

export interface DualMetricCardOption {
  value: string
  label: string
}

export interface DualMetricCardProps extends React.ComponentProps<'div'> {
  title: string
  /** Usually two metrics, shown side by side. */
  metrics: DualMetricCardMetric[]
  /** Options for the header dropdown. Omit to hide it. */
  options?: DualMetricCardOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Number of ticks in each tick bar. */
  segments?: number
  /** Denser padding and typography for dashboard overview layouts. */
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

/** A card with two metrics side by side, each with a value, share badge, meter, and a supporting fact. */
function DualMetricCard({
  title,
  metrics,
  options,
  value,
  defaultValue,
  onValueChange,
  segments = 30,
  compact = false,
  embedded = false,
  className,
  ...props
}: DualMetricCardProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? options?.[0]?.value ?? '')
  const selected = value ?? internal
  const selectedLabel = options?.find((option) => option.value === selected)?.label
  const total = metrics.reduce((acc, metric) => acc + metric.value, 0)

  const metricsGrid = (
    <TooltipProvider>
      <div
        className={cn(
          'grid @container',
          embedded
            ? 'grid-cols-2 gap-4'
            : '@min-[14rem]:grid-cols-2 @min-[14rem]:divide-x @min-[14rem]:gap-0',
          compact && !embedded ? 'gap-3' : !embedded ? 'gap-6' : undefined,
        )}
      >
            {metrics.map((metric, index) => {
              const color = metric.color ?? defaultColors[index % defaultColors.length]
              const share = total ? metric.value / total : 0
              const fill = metric.progress ?? share * 100
              return (
                <div
                  key={metric.label}
                  data-slot="dual-metric"
                  className={cn(
                    'flex min-w-0 flex-col gap-0.5',
                    !embedded && '@min-[14rem]:first:pl-0 @min-[14rem]:last:pr-0',
                    !embedded && (compact ? '@min-[14rem]:px-3' : '@min-[14rem]:px-5'),
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <MetricValue
                      value={metric.value}
                      format={metric.format}
                      currency={metric.currency}
                      className={cn(
                        'font-semibold tracking-tight',
                        compact ? 'text-xl' : 'text-3xl',
                      )}
                    />
                    {metric.showShare ? (
                      <span
                        className="rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums"
                        style={{
                          color,
                          backgroundColor: `color-mix(in oklab, ${color} 15%, transparent)`,
                        }}
                      >
                        {formatNumber(share, { format: 'percent', maximumFractionDigits: 2 })}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-muted-foreground text-xs">{metric.label}</span>
                  <div className={cn('flex items-center', compact ? 'mt-1 h-3' : 'mt-2 h-4')}>
                    {metric.meter === 'bar' ? (
                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(fill)}
                        className="bg-muted h-2 w-full overflow-hidden rounded-full"
                      >
                        <div
                          className="h-full rounded-full transition-[width]"
                          style={{
                            width: `${Math.min(100, Math.max(0, fill))}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    ) : (
                      <TickBar
                        value={fill}
                        segments={segments}
                        color={color}
                        className={compact ? 'h-3 gap-px' : 'h-4 gap-0.5'}
                      />
                    )}
                  </div>
                  {metric.detail ? (
                    <div className={cn('flex flex-col gap-0.5', compact ? 'mt-1.5' : 'mt-4')}>
                      <span className="text-muted-foreground flex items-center gap-1 text-xs">
                        {metric.detail.label}
                        {metric.detail.description ? (
                          <Tooltip>
                            <TooltipTrigger>
                              <button
                                type="button"
                                className="hover:text-foreground inline-flex rounded-full"
                              >
                                <Info className="size-3.5" />
                                <span className="sr-only">About {metric.detail.label}</span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-56">
                              {metric.detail.description}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
                      </span>
                      <span className="text-xs font-medium tabular-nums">
                        {metric.detail.value}
                      </span>
                    </div>
                  ) : null}
                </div>
              )
            })}
      </div>
    </TooltipProvider>
  )

  return (
    <EmbeddedBlockRoot
      className={cn('h-full w-full', !embedded && 'gap-0 py-0', className)}
      embedded={embedded}
      slot="dual-metric-card"
      {...props}
    >
      {!embedded ? (
        <CardHeader
          className={cn('flex items-center justify-between gap-2', compact ? 'py-2' : 'py-3')}
        >
          <CardTitle className={cn(compact ? 'text-xs' : 'text-sm')}>{title}</CardTitle>
          {options?.length ? (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button size="sm" variant="outline">
                  {selectedLabel}
                  <ChevronDown className="text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  onValueChange={(next) => {
                    setInternal(next)
                    onValueChange?.(next)
                  }}
                  value={selected}
                >
                  {options.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </CardHeader>
      ) : null}
      <EmbeddedBlockBody
        className={cn(!embedded && (compact ? 'py-2.5' : 'py-5'))}
        embedded={embedded}
      >
        {metricsGrid}
      </EmbeddedBlockBody>
    </EmbeddedBlockRoot>
  )
}

export { DualMetricCard }
