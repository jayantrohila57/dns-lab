'use client'

import * as React from 'react'
import { ChevronDown } from 'lucide-react'

import { EmbeddedBlockBody, EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import { formatNumber, type NumberFormat } from '@/components/dashboardcn/lib/format'
import { ChartTooltipProvider, ChartTooltipRow } from '@/components/dashboardcn/ui/chart-tooltip'
import { DeltaBadge } from '@/components/dashboardcn/ui/delta-badge'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { TickBar } from '@/components/dashboardcn/ui/tick-bar'
import { Button } from '@/components/ui/button'
import {
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export interface StageBarsStage {
  name: string
  value: number
  /** Any CSS color. Defaults to chart-1 through chart-5 in order. */
  color?: string
  /** Small icon drawn at the left end of the bar. */
  icon?: React.ReactNode
  /** Bar fill 0–1 in dense rows; overrides barScale from values. */
  barFill?: number
  /** % column in dense rows 0–1; overrides sum-of-values share. */
  portion?: number
  /** Secondary line under the stage name in dense rows. */
  subLabel?: string
  tooltip?: string
}

export interface StageBarsRange {
  value: string
  label: string
  /** Top of the funnel first. */
  stages: StageBarsStage[]
  /** Change in the first stage vs the previous range, as a fraction. */
  delta?: number
}

export interface StageBarsCardProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  title: string
  /** Top of the funnel first. Ignored when `ranges` is set. */
  stages?: StageBarsStage[]
  /** Change in the first stage, as a fraction. Ignored when `ranges` is set. */
  delta?: number
  /** Context for the delta, e.g. "vs last week". */
  deltaLabel?: string
  invertDelta?: boolean
  /** Static text in the header, e.g. "Last 30 days". Replaced by the picker when `ranges` is set. */
  caption?: string
  /** Ranges for the header picker. Each carries its own stages. */
  ranges?: StageBarsRange[]
  range?: string
  defaultRange?: string
  onRangeChange?: (value: string) => void
  format?: NumberFormat
  currency?: string
  /** Any CSS color. Paints every bar in it, in place of the per-stage palette. */
  color?: string
  /** Show a tile with the name and value for each stage under the bars. */
  showTiles?: boolean
  /** Show the icons inside the bars. */
  showIcons?: boolean
  compact?: boolean
  embedded?: boolean
  /** When false, skips the large headline (for use inside OverviewMetricCard). */
  showHeadline?: boolean
  /**
   * Bar length: `first` = share of top stage (funnel); `max` = share of largest value (like BarList).
   */
  barScale?: 'first' | 'max'
  /** Dense / embedded row meter style. */
  meter?: 'bar' | 'ticks'
  /** Tick count when `meter` is `ticks`. */
  segments?: number
  /**
   * Embedded layout: `stack` = health-style tiles; `rows` = one compact horizontal line per stage.
   */
  embeddedLayout?: 'stack' | 'rows'
}

const defaultColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

/** The funnel as a list: a rounded bar per stage with its name, value, and share of the first stage. Hovering a stage swaps the headline. */
function StageBarsCard({
  title,
  stages: stagesProp = [],
  delta: deltaProp,
  deltaLabel,
  invertDelta,
  caption,
  ranges,
  range: rangeProp,
  defaultRange,
  onRangeChange,
  format = 'number',
  currency,
  color,
  showTiles: showTilesProp,
  showIcons = true,
  compact = false,
  embedded = false,
  showHeadline: showHeadlineProp,
  barScale = 'first',
  meter = 'bar',
  segments = 20,
  embeddedLayout = 'stack',
  className,
  ...props
}: StageBarsCardProps) {
  const showHeadline = showHeadlineProp ?? !(embedded || compact)
  const showTiles = showTilesProp ?? (!embedded && !compact)
  const denseRows = embedded || compact
  const stackedEmbedded = embedded && embeddedLayout === 'stack'

  const [rangeState, setRangeState] = React.useState(defaultRange ?? ranges?.[0]?.value)
  const range = rangeProp ?? rangeState
  const setRange = (value: string) => {
    setRangeState(value)
    onRangeChange?.(value)
  }
  const current = ranges?.find((option) => option.value === range) ?? ranges?.[0]
  const delta = current ? current.delta : deltaProp

  const sourceStages = current?.stages ?? stagesProp
  const first = sourceStages[0]
  const stageMax = Math.max(...sourceStages.map((s) => s.value), 0)
  const stageTotal = sourceStages.reduce((sum, s) => sum + s.value, 0)
  const stages = sourceStages.map((stage, index) => {
    const scale =
      barScale === 'max'
        ? stageMax > 0
          ? stage.value / stageMax
          : 0
        : first && first.value > 0
          ? stage.value / first.value
          : 0
    const barShare = stage.barFill ?? scale
    const portion = stage.portion ?? (stageTotal > 0 ? stage.value / stageTotal : 0)
    return {
      ...stage,
      share: Math.min(1, Math.max(0, barShare)),
      totalShare: Math.min(1, Math.max(0, portion)),
      fill: stage.color ?? color ?? defaultColors[index % defaultColors.length],
      opacity: color && !stage.color ? 1 - index * (0.6 / Math.max(sourceStages.length - 1, 1)) : 1,
    }
  })

  const [active, setActive] = React.useState<number | null>(null)
  const hovered = active !== null ? stages[active] : undefined
  const headline = hovered ?? stages[0]
  const percent = (share: number) =>
    formatNumber(share, { format: 'percent', maximumFractionDigits: 0 })

  const headlineBlock = (
  <>
    {!embedded && title ? <CardDescription>{title}</CardDescription> : null}
    <MetricValue
      value={headline?.value ?? 0}
      format={format}
      currency={currency}
      className={cn(
        'font-semibold tabular-nums tracking-tight',
        compact || embedded ? 'text-xl' : 'text-3xl',
      )}
    />
    <div
      className={cn(
        'flex min-h-5 items-center gap-1.5',
        compact || embedded ? 'text-xs' : 'text-sm',
      )}
    >
      {hovered ? (
        <span className="text-muted-foreground truncate">
          {hovered.name}
          {hovered !== stages[0] ? (
            <>
              {' · '}
              <span className="text-foreground font-medium tabular-nums">
                {percent(hovered.share)}
              </span>{' '}
              of {stages[0]?.name}
            </>
          ) : null}
        </span>
      ) : (
        <>
          {delta !== undefined ? (
            <DeltaBadge delta={delta} invert={invertDelta} variant="soft" />
          ) : null}
          {deltaLabel ? <span className="text-muted-foreground">{deltaLabel}</span> : null}
        </>
      )}
    </div>
  </>
  )

  const rangePicker =
    ranges?.length ? (
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" size="sm">
            {current?.label}
            <ChevronDown className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={range} onValueChange={setRange}>
            {ranges.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : caption ? (
      <span className="text-muted-foreground text-sm">{caption}</span>
    ) : null

  const spreadEmbedded = stackedEmbedded && stages.length <= 8
  const scrollEmbedded = stackedEmbedded && stages.length > 8

  const stageRowTooltip = (stage: (typeof stages)[number]) => {
    if (stage.tooltip) {
      return stage.tooltip
    }
    const lines = [
      `${stage.name}: ${formatNumber(stage.value, { format, currency, maximumFractionDigits: 0 })}`,
      `${formatNumber(stage.totalShare, { format: 'percent', maximumFractionDigits: 0 })} share of total`,
      `Bar at ${formatNumber(stage.share, { format: 'percent', maximumFractionDigits: 0 })} of the largest`,
    ]
    if (stage.subLabel) {
      lines.push(stage.subLabel)
    }
    return lines.join(' · ')
  }

  const denseRowMeter = (stage: (typeof stages)[number]) =>
    meter === 'ticks' ? (
      <TickBar
        className="h-3 w-full gap-px"
        color={stage.fill}
        segments={compact || embedded ? Math.min(segments, 16) : segments}
        value={stage.share * 100}
      />
    ) : (
      <div className="bg-muted h-3 w-full overflow-hidden rounded-full">
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{
            width: `${Math.round(stage.share * 1000) / 10}%`,
            minWidth: stage.share > 0 ? 4 : 0,
            backgroundColor: stage.fill,
            opacity: stage.opacity,
          }}
        />
      </div>
    )

  const inlineStageRows = (listClassName?: string) => (
    <div
      data-slot="stage-bars"
      role="list"
      className={cn('flex w-full min-w-0 flex-col gap-1.5', listClassName)}
      onMouseLeave={() => setActive(null)}
    >
      {stages.map((stage, index) => (
        <ChartTooltipRow
          key={stage.name}
          content={stageRowTooltip(stage)}
          data-active={active === index || undefined}
          onMouseEnter={() => setActive(index)}
          role="listitem"
          className={cn(
            'grid w-full grid-cols-[minmax(0,4.5rem)_1fr_auto] items-center gap-x-2 text-xs sm:grid-cols-[5.5rem_1fr_auto] sm:gap-x-3',
            active !== null && active !== index && 'opacity-50',
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            {showIcons && stage.icon ? (
              <span className="text-muted-foreground size-4 shrink-0 [&>svg]:size-3.5">
                {stage.icon}
              </span>
            ) : (
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-[2px]"
                style={{ backgroundColor: stage.fill, opacity: stage.opacity }}
              />
            )}
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="text-foreground truncate font-medium">{stage.name}</span>
              {stage.subLabel ? (
                <span className="text-muted-foreground truncate text-[10px]">{stage.subLabel}</span>
              ) : null}
            </div>
          </div>
          <div className="min-w-0">{denseRowMeter(stage)}</div>
          <div className="flex min-w-[4.25rem] items-baseline justify-end gap-2 tabular-nums">
            <span className="text-muted-foreground text-[11px]">
              {formatNumber(stage.totalShare, {
                format: 'percent',
                maximumFractionDigits: 0,
              })}
            </span>
            <span className="text-foreground min-w-[1.75rem] text-right text-xs font-semibold">
              {formatNumber(stage.value, { format, currency, maximumFractionDigits: 0 })}
            </span>
          </div>
        </ChartTooltipRow>
      ))}
    </div>
  )

  const bars = denseRows ? (
    stackedEmbedded ? (
      <div
        data-slot="stage-bars"
        role="list"
        className={cn(
          'flex min-h-0 w-full flex-1 flex-col',
          scrollEmbedded ? 'overflow-y-auto pr-0.5' : spreadEmbedded ? 'justify-evenly' : undefined,
        )}
        onMouseLeave={() => setActive(null)}
      >
        {stages.map((stage, index) => (
          <ChartTooltipRow
            key={stage.name}
            content={stageRowTooltip(stage)}
            data-active={active === index || undefined}
            onMouseEnter={() => setActive(index)}
            role="listitem"
            className={cn(
              'flex min-w-0 flex-col gap-1.5 pt-2 first:pt-0 not-first:border-t not-first:border-border/50',
              spreadEmbedded && 'flex-1 justify-center',
              scrollEmbedded && 'shrink-0 py-2',
              active !== null && active !== index && 'opacity-50',
            )}
          >
            <div className="flex items-center gap-2">
              {showIcons && stage.icon ? (
                <span className="text-muted-foreground size-4 shrink-0 [&>svg]:size-3.5">
                  {stage.icon}
                </span>
              ) : (
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: stage.fill, opacity: stage.opacity }}
                />
              )}
              <span className="min-w-0 flex-1 truncate text-xs font-medium sm:text-sm">{stage.name}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <MetricValue
                value={stage.value}
                format={format}
                currency={currency}
                className="text-lg font-semibold tracking-tight"
              />
              <span className="text-muted-foreground text-xs">
                {formatNumber(stage.totalShare, {
                  format: 'percent',
                  maximumFractionDigits: 0,
                })}{' '}
                share
              </span>
              {stage.subLabel ? (
                <span className="text-muted-foreground w-full text-[10px] sm:w-auto">{stage.subLabel}</span>
              ) : null}
            </div>
            {denseRowMeter(stage)}
          </ChartTooltipRow>
        ))}
      </div>
    ) : inlineStageRows(
        embedded && stages.length > 8 ? 'min-h-0 max-h-full overflow-y-auto pr-0.5' : undefined,
      )
  ) : (
    <div
      data-slot="stage-bars"
      role="list"
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-y-1"
      onMouseLeave={() => setActive(null)}
    >
      {stages.map((stage, index) => (
        <div
          key={stage.name}
          role="listitem"
          data-active={active === index || undefined}
          onMouseEnter={() => setActive(index)}
          className={cn(
            'col-span-3 grid grid-cols-subgrid items-center gap-x-3 rounded-md px-1 py-1 transition-opacity duration-200 -mx-1',
            active !== null && active !== index && 'opacity-40',
          )}
        >
          <span className="text-muted-foreground truncate text-right text-sm">{stage.name}</span>
          <div className="bg-muted relative h-4 overflow-hidden rounded-full">
            <div
              className="relative h-full rounded-full transition-[width] duration-500 ease-out"
              style={{
                width: `${Math.round(stage.share * 1000) / 10}%`,
                minWidth: stage.icon && showIcons ? 16 : 4,
                backgroundColor: stage.fill,
                opacity: stage.opacity,
              }}
            >
              {stage.icon && showIcons ? (
                <span className="text-background absolute inset-y-0 left-0 flex w-4 items-center justify-center [&>svg]:size-3">
                  {stage.icon}
                </span>
              ) : null}
            </div>
          </div>
          <span className="flex items-baseline justify-end gap-2 text-sm tabular-nums">
            <span className="font-medium">
              {formatNumber(stage.value, { format, currency })}
            </span>
            <span className="text-muted-foreground w-9 text-right text-xs">
              {percent(stage.share)}
            </span>
          </span>
        </div>
      ))}
    </div>
  )

  const tiles =
    showTiles && stages.length > 0 ? (
      <div
        className={cn(
          'grid grid-cols-2 gap-2',
          !embedded && '@xs/card:grid-cols-3',
        )}
      >
        {stages.map((stage, index) => (
          <div
            key={stage.name}
            data-active={active === index || undefined}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            className={cn(
              'flex min-w-0 flex-col gap-0.5 rounded-lg border px-2.5 py-2 transition-[opacity,border-color] duration-200',
              active !== null && active !== index && 'opacity-50',
              active === index && 'border-foreground/20',
            )}
          >
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: stage.fill, opacity: stage.opacity }}
              />
              <span className="truncate">{stage.name}</span>
            </span>
            <span className="truncate text-sm font-semibold tabular-nums">
              {formatNumber(stage.value, { format, currency })}
            </span>
          </div>
        ))}
      </div>
    ) : null

  return (
    <EmbeddedBlockRoot
      className={cn(
        '@container/card w-full',
        stackedEmbedded && 'flex h-full min-h-0 flex-1 flex-col',
        !embedded && 'gap-4',
        className,
      )}
      embedded={embedded}
      slot="stage-bars-card"
      {...props}
    >
      {!embedded ? (
        <CardHeader className="@max-sm/card:[grid-template-columns:minmax(0,1fr)]!">
          <CardTitle className="sr-only">{title}</CardTitle>
          {headlineBlock}
          {rangePicker ? (
            <CardAction className="@max-sm/card:[grid-area:auto]! @max-sm/card:justify-self-start!">
              {rangePicker}
            </CardAction>
          ) : null}
        </CardHeader>
      ) : null}
      <EmbeddedBlockBody
        className={cn(
          'flex flex-col',
          stackedEmbedded ? 'min-h-0 flex-1 gap-0' : embedded ? 'gap-0' : 'gap-5',
        )}
        embedded={embedded}
      >
        {showHeadline ? headlineBlock : null}
        {embedded && rangePicker ? (
          <div className="flex justify-end">{rangePicker}</div>
        ) : null}
        <ChartTooltipProvider>
          {bars}
        </ChartTooltipProvider>
        {tiles}
      </EmbeddedBlockBody>
    </EmbeddedBlockRoot>
  )
}

export { StageBarsCard }