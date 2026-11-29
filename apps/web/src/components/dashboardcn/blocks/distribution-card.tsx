'use client'

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { type NumberFormat } from "@/components/dashboardcn/lib/format"
import { Button } from "@/components/ui/button"
import { EmbeddedBlockBody, EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import { CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DeltaBadge } from "@/components/dashboardcn/ui/delta-badge"
import { DistributionBar } from "@/components/dashboardcn/ui/distribution-bar"
import { MetricValue } from "@/components/dashboardcn/ui/metric-value"

export interface DistributionCardItem {
  name: string
  value: number
  icon?: React.ReactNode
  /** Any CSS color. Defaults to chart-1 through chart-5 in order. */
  color?: string
}

export interface DistributionCardOption {
  value: string
  label: string
}

export interface DistributionCardProps extends React.ComponentProps<'div'> {
  title: string
  items: DistributionCardItem[]
  /** Headline total. Defaults to the sum of the items. */
  total?: number
  /** Absolute change in the total, in the same unit, e.g. 390000 for +$390k. */
  delta?: number
  format?: NumberFormat
  currency?: string
  /** Small label above each item's value, e.g. "Capital in". */
  valueLabel?: string
  /** Options for the header dropdown. Omit to hide it. */
  options?: DistributionCardOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  compact?: boolean
  embedded?: boolean
}

const defaultColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

const compactFormatters = new Map<string, Intl.NumberFormat>()

/** "$12.4M", or "+$390K" when signed. */
function formatCompact(
  value: number,
  format: NumberFormat,
  currency: string,
  signed = false
) {
  const key = `${format}:${currency}:${signed}`
  let formatter = compactFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      ...(format === "currency" ? { style: "currency", currency } : {}),
      notation: "compact",
      signDisplay: signed ? "exceptZero" : "auto",
      // Explicit minimum keeps Node and browsers in agreement ("$390K", not "$390.0K").
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    })
    compactFormatters.set(key, formatter)
  }
  return formatter.format(value)
}

/** A total with delta, a stacked share bar, and a ranked list of the contributors. */
function DistributionCard({
  title,
  items,
  total,
  delta,
  format = "currency",
  currency = "USD",
  valueLabel,
  options,
  value,
  defaultValue,
  onValueChange,
  compact = false,
  embedded = false,
  className,
  ...props
}: DistributionCardProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? options?.[0]?.value ?? "")
  const selected = value ?? internal
  const selectedLabel = options?.find((option) => option.value === selected)?.label
  const sum = total ?? items.reduce((acc, item) => acc + item.value, 0)
  const segments = items.map((item, index) => ({
    ...item,
    color: item.color ?? defaultColors[index % defaultColors.length],
  }))

  const body = (
    <>
        <div className="flex flex-wrap items-center gap-2">
          <MetricValue
            className={cn(
              'font-semibold tabular-nums tracking-tight',
              compact ? 'text-lg' : 'text-3xl',
            )}
            currency={currency}
            format={format}
            maximumFractionDigits={0}
            value={sum}
          />
          {delta !== undefined ? (
            <DeltaBadge delta={delta} variant="soft">
              {formatCompact(delta, format, currency, true)}
            </DeltaBadge>
          ) : null}
        </div>
        <DistributionBar
          className={compact ? 'gap-2' : undefined}
          segments={segments}
          showLegend={false}
        />
        <ul
          className={cn(
            'flex flex-col overflow-y-auto',
            embedded ? 'gap-1' : 'divide-y',
            compact || embedded ? 'max-h-[9.5rem]' : undefined,
          )}
        >
          {segments.map((item) => (
            <li
              key={item.name}
              data-slot="distribution-card-item"
              className={cn('flex items-center gap-2', compact ? 'py-1.5' : 'gap-3 py-3 last:pb-0')}
            >
              {item.icon && !embedded ? (
                <span
                  className={cn(
                    'bg-muted flex shrink-0 items-center justify-center rounded-lg',
                    compact ? 'size-7 [&>svg]:size-3.5' : 'size-9 [&>svg]:size-5',
                  )}
                >
                  {item.icon}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: item.color }}
                />
              )}
              <span className="min-w-0 flex-1 truncate text-xs font-medium sm:text-sm">
                {item.name}
              </span>
              <div className="flex flex-col items-end">
                {valueLabel ? (
                  <span className="text-muted-foreground text-xs">{valueLabel}</span>
                ) : null}
                <MetricValue
                  value={item.value}
                  format={format}
                  currency={currency}
                  maximumFractionDigits={0}
                  className="text-sm font-semibold"
                />
              </div>
            </li>
          ))}
        </ul>
    </>
  )

  return (
    <EmbeddedBlockRoot
      className={cn('h-full w-full', !embedded && 'gap-0 py-0', className)}
      embedded={embedded}
      slot="distribution-card"
      {...props}
    >
      {!embedded ? (
        <CardHeader
          className={cn('flex items-center justify-between gap-2', compact ? 'py-2' : 'py-3')}
        >
          <CardTitle className={compact ? 'text-xs' : 'text-sm'}>{title}</CardTitle>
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
        className={cn(
          'flex flex-col',
          !embedded && (compact ? 'gap-2.5 px-3 py-2.5' : 'gap-4 py-5'),
          embedded && 'gap-2',
        )}
        embedded={embedded}
      >
        {body}
      </EmbeddedBlockBody>
    </EmbeddedBlockRoot>
  )
}

export { DistributionCard }
