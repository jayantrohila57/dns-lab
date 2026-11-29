'use client'

import type * as React from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export function ChartTooltipProvider({ children }: { children: React.ReactNode }) {
  return <TooltipProvider>{children}</TooltipProvider>
}

type ChartTooltipRowProps = {
  content: React.ReactNode
  children: React.ReactNode
  className?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
} & Omit<React.ComponentProps<'div'>, 'children'>

/** Wraps a chart row/bar so hover shows detail in a tooltip (Base UI trigger). */
export function ChartTooltipRow({
  content,
  children,
  className,
  side = 'top',
  ...props
}: ChartTooltipRowProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div
            className={cn(
              'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
              className,
            )}
            tabIndex={0}
            {...props}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent align="start" className="max-w-72 text-left leading-snug" side={side}>
        {content}
      </TooltipContent>
    </Tooltip>
  )
}
