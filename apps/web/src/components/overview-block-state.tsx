import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { OverviewMetricCard } from '@/components/overview-metric-card'
import { cn } from '@/lib/utils'

type OverviewBlockStateProps = {
  icon: LucideIcon
  title: string
  description: string
  className?: string
  children: ReactNode
}

export function OverviewBlockState({
  icon,
  title,
  description,
  className,
  children,
}: OverviewBlockStateProps) {
  return (
    <OverviewMetricCard
      className={cn(className)}
      contentClassName="text-muted-foreground text-xs"
      description={description}
      icon={icon}
      title={title}
    >
      {children}
    </OverviewMetricCard>
  )
}