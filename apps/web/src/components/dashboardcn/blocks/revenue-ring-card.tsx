'use client'

import { ArrowRight, WalletCards } from 'lucide-react'
import type * as React from 'react'
import type { NumberFormat } from '@/components/dashboardcn/lib/format'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { RadialGauge } from '@/components/dashboardcn/ui/radial-gauge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface RevenueRingLegendItem {
  label: string
  color?: string
}

export interface RevenueRingCardProps extends React.ComponentProps<typeof Card> {
  /** Optional card header title (matches other dashboard blocks). */
  title?: string
  label: string
  value: number
  format?: NumberFormat
  currency?: string
  progress: number
  segments?: number
  color?: string
  trackColor?: string
  icon?: React.ReactNode
  legend?: RevenueRingLegendItem[]
  action?: { label: string; href?: string; onClick?: () => void }
  /** Ring diameter in pixels. */
  gaugeSize?: number
  compact?: boolean
  embedded?: boolean
}

/** A centered metric inside a dense segmented ring, with a legend and full-width action. */
function RevenueRingCard({
  title,
  label,
  value,
  format = 'currency',
  currency = 'USD',
  progress,
  segments = 56,
  color = 'var(--foreground)',
  trackColor = 'var(--muted)',
  icon,
  legend = [],
  action,
  gaugeSize,
  compact = false,
  embedded = false,
  className,
  ...props
}: RevenueRingCardProps) {
  const ringSize = gaugeSize ?? (compact ? 148 : 220)
  const showHeader = title && !embedded
  return (
    <Card
      data-slot="revenue-ring-card"
      className={cn(
        '@container/card h-full w-full overflow-hidden',
        embedded
          ? 'gap-2 border-0 bg-transparent py-0 shadow-none before:hidden'
          : showHeader
            ? 'gap-0 py-0'
            : 'gap-5',
        className,
      )}
      {...props}
    >
      {showHeader ? (
        <CardHeader className={compact ? 'py-2' : 'py-3'}>
          <CardTitle className={compact ? 'text-xs' : 'text-sm'}>{title}</CardTitle>
        </CardHeader>
      ) : null}
      <CardContent
        className={cn(
          'flex flex-col items-center',
          embedded
            ? 'gap-2 p-0'
            : compact
              ? 'gap-2 px-3 py-2.5'
              : 'gap-4 px-4 py-5 sm:gap-5',
        )}
      >
        <RadialGauge
          value={progress}
          sweep={300}
          startAngle={-150}
          segments={segments}
          gap={2.4}
          size={ringSize}
          thickness={compact ? 8 : 10}
          color={color}
          trackColor={trackColor}
          animate
          animationDuration={800}
          className="max-w-full"
        >
          <span
            className={cn(
              'bg-muted/70 flex items-center justify-center rounded-full [&>svg]:size-3.5',
              compact ? 'mb-1.5 size-8' : 'mb-3 size-11 [&>svg]:size-4',
            )}
          >
            {icon ?? <WalletCards />}
          </span>
          <span className="text-muted-foreground text-xs">{label}</span>
          <MetricValue
            value={value}
            format={format}
            currency={currency}
            className={cn(
              'font-semibold tracking-tight',
              compact ? 'mt-0 text-base' : 'mt-0.5 text-xl',
            )}
          />
        </RadialGauge>

        {legend.length ? (
          <div
            className={cn(
              'flex flex-wrap items-center justify-center',
              compact ? 'gap-x-3 gap-y-1' : 'gap-x-5 gap-y-2',
            )}
          >
            {legend.map((item) => (
              <span
                key={item.label}
                className="text-muted-foreground flex items-center gap-2 text-xs"
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: item.color ?? 'var(--muted-foreground)' }}
                />
                <span className="border-b border-dotted">{item.label}</span>
              </span>
            ))}
          </div>
        ) : null}

        {action ? (
          <Button
            className={cn('w-full', compact ? 'h-8 text-xs' : undefined)}
            onClick={action.href ? undefined : action.onClick}
            size={compact ? 'sm' : 'default'}
            render={
              action.href ? (
                <a href={action.href}>
                  {action.label}
                  <ArrowRight />
                </a>
              ) : undefined
            }
          >
            {action.href ? null : (
              <>
                {action.label}
                <ArrowRight />
              </>
            )}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export { RevenueRingCard }
