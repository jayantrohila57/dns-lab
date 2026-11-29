import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

type SkeletonBlockProps = {
  className?: string
}

/** Matches embedded TickKpiCard (3 probe rows). */
export function OverviewTickRowsSkeleton({ className }: SkeletonBlockProps) {
  return (
    <div className={cn('flex min-h-[10.5rem] flex-col justify-center gap-3', className)}>
      {[0, 1, 2].map((i) => (
        <div
          className={cn('flex flex-col gap-2', i > 0 && 'border-border/50 border-t pt-3')}
          key={i}
        >
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 shrink-0 rounded-md" />
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="ml-auto h-3.5 w-10" />
          </div>
          <Skeleton className="h-6 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}

/** Matches embedded RingKpiCard (dual rings + center). */
export function OverviewRingSkeleton({ className }: SkeletonBlockProps) {
  return (
    <div className={cn('flex min-h-[10.5rem] items-center justify-center gap-6', className)}>
      <Skeleton className="size-20 shrink-0 rounded-full" />
      <Skeleton className="size-20 shrink-0 rounded-full" />
    </div>
  )
}

/** Two stacked stage bar rows (managed zones metrics). */
export function OverviewStageStackSkeleton({ className }: SkeletonBlockProps) {
  return (
    <div className={cn('flex min-h-[10.5rem] flex-col justify-center gap-4', className)}>
      {[0, 1].map((i) => (
        <div className="flex flex-col gap-2" key={i}>
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-md" />
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="ml-auto h-3.5 w-8" />
          </div>
          <Skeleton className="h-5 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}

/** Several horizontal bar rows (record types). */
export function OverviewStageRowsSkeleton({
  className,
  rows = 5,
}: SkeletonBlockProps & { rows?: number }) {
  return (
    <div className={cn('flex min-h-[11rem] flex-col gap-3 pt-1', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div className="flex flex-col gap-1.5" key={i}>
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-md" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-4 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}

/** Bar list placeholder. */
export function OverviewBarListSkeleton({
  className,
  rows = 5,
}: SkeletonBlockProps & { rows?: number }) {
  return (
    <div className={cn('flex min-h-[11rem] w-full flex-col gap-2.5 pt-1', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div className="flex items-center gap-2" key={i}>
          <Skeleton className="h-3 min-w-0 max-w-[40%] flex-1" />
          <Skeleton className="h-4 min-w-0 flex-[2] rounded-md" />
          <Skeleton className="h-3 w-9 shrink-0" />
        </div>
      ))}
    </div>
  )
}

/** Compact table body placeholder. */
export function OverviewTableSkeleton({
  className,
  rows = 5,
}: SkeletonBlockProps & { rows?: number }) {
  return (
    <div className={cn('flex min-h-[14rem] flex-col gap-2 pt-1', className)}>
      <div className="border-border/60 flex gap-3 border-b pb-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton className="h-3 w-16" key={i} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton className="h-8 w-full rounded-md" key={i} />
      ))}
    </div>
  )
}

export type OverviewPlaceholderLayout =
  | 'tick-rows'
  | 'ring'
  | 'stage-stack'
  | 'stage-rows'
  | 'bar-list'
  | 'table'

export function OverviewPlaceholder({
  layout,
  className,
}: {
  layout: OverviewPlaceholderLayout
  className?: string
}) {
  const map: Record<OverviewPlaceholderLayout, ReactNode> = {
    'bar-list': <OverviewBarListSkeleton className={className} />,
    ring: <OverviewRingSkeleton className={className} />,
    'stage-rows': <OverviewStageRowsSkeleton className={className} />,
    'stage-stack': <OverviewStageStackSkeleton className={className} />,
    table: <OverviewTableSkeleton className={className} />,
    'tick-rows': <OverviewTickRowsSkeleton className={className} />,
  }
  return map[layout]
}
