import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type PageLayoutProps = {
  title: string
  description: string
  children?: ReactNode
  toolbar?: ReactNode
  className?: string
  /** Tighter page chrome for dense dashboards (e.g. Overview). */
  dense?: boolean
}

export function PageLayout({
  title,
  description,
  children,
  toolbar,
  className,
  dense = false,
}: PageLayoutProps) {
  return (
    <div
      className={cn(
        'mx-auto flex w-full min-w-0 flex-col',
        dense ? 'gap-3' : 'gap-6',
        className ?? 'max-w-5xl',
      )}
    >
      <header
        className={cn(
          'flex flex-col lg:flex-row lg:items-start lg:justify-between',
          dense ? 'gap-2' : 'gap-4',
        )}
      >
        <div className={cn('flex min-w-0 flex-col', dense ? 'gap-0.5' : 'gap-2')}>
          <h2
            className={cn(
              'font-semibold tracking-tight',
              dense ? 'text-lg' : 'text-2xl',
            )}
          >
            {title}
          </h2>
          <p className={cn('text-muted-foreground max-w-prose', dense ? 'text-xs' : 'text-sm')}>
            {description}
          </p>
        </div>
        {toolbar ? (
          <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:gap-3 lg:w-auto lg:justify-end">
            {toolbar}
          </div>
        ) : null}
      </header>
      {children}
    </div>
  )
}
