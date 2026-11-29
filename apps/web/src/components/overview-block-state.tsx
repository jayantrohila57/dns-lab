import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { OverviewMetricCard } from '@/components/overview-metric-card'
import {
  OverviewPlaceholder,
  type OverviewPlaceholderLayout,
} from '@/components/overview-widget-skeletons'
import { cn } from '@/lib/utils'

const SHELL = 'min-h-0 h-full flex-1' as const

type OverviewBlockStateProps = {
  icon: LucideIcon
  title: string
  description: string
  className?: string
  /** Fixed-height skeleton while loading — avoids swapping card height. */
  placeholder?: OverviewPlaceholderLayout
  footer?: ReactNode
  children?: ReactNode
}

export function OverviewBlockState({
  icon,
  title,
  description,
  className,
  placeholder,
  footer,
  children,
}: OverviewBlockStateProps) {
  return (
    <OverviewMetricCard
      className={cn(SHELL, className)}
      contentClassName={cn(
        placeholder
          ? 'min-h-0 flex-1'
          : 'text-muted-foreground flex min-h-[10.5rem] flex-1 items-center text-xs',
      )}
      description={description}
      footer={footer}
      icon={icon}
      title={title}
    >
      {placeholder ? <OverviewPlaceholder layout={placeholder} /> : children}
    </OverviewMetricCard>
  )
}
