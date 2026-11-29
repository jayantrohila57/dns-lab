import { Info, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { metricCardDescriptionClassName } from '@/lib/metric-card-description'
import { cn } from '@/lib/utils'

export type OverviewMetricCardProps = {
  icon: LucideIcon
  title: string
  description: string
  /** Hover help; defaults to `description`. */
  tooltip?: string
  children: ReactNode
  action?: ReactNode
  footer?: ReactNode
  className?: string
  contentClassName?: string
}

/** Unified overview dashboard card: icon, title, description, then block content. */
export function OverviewMetricCard({
  icon: Icon,
  title,
  description,
  tooltip,
  children,
  action,
  footer,
  className,
  contentClassName,
}: OverviewMetricCardProps) {
  const tooltipText = tooltip ?? description

  return (
    <Card className={cn('flex h-full min-w-0 flex-col', className)}>
      <CardHeader className="relative gap-2 p-5 pb-1 pr-11">
        <div className="flex items-start gap-2">
          <span className="bg-muted/60 text-foreground flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 [&>svg]:size-4">
            <Icon aria-hidden />
          </span>
          <div className="min-w-0 flex-1 space-y-0.5">
            <CardTitle className="text-base leading-tight">{title}</CardTitle>
            <CardDescription className={metricCardDescriptionClassName} title={description}>
              {description}
            </CardDescription>
          </div>
        </div>
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1">
          {action ? <CardAction className="static p-0">{action}</CardAction> : null}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground inline-flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-muted/80"
                  />
                }
              >
                <Info aria-hidden className="size-3.5" />
                <span className="sr-only">About {title}</span>
              </TooltipTrigger>
              <TooltipContent align="end" className="max-w-72 text-left leading-snug" side="bottom">
                {tooltipText}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardHeader>
      <CardPanel
        className={cn('flex min-h-0 flex-1 flex-col gap-1 px-5 pb-5 pt-0', contentClassName)}
      >
        {children}
      </CardPanel>
      <CardFooter
        className={cn(
          'text-muted-foreground min-h-7 px-5 pb-5 pt-0 text-xs leading-snug',
          !footer && 'invisible',
        )}
      >
        {footer ?? '\u00a0'}
      </CardFooter>
    </Card>
  )
}
