'use client'

import { ChevronDown, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

type ZoneDetailSectionProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  defaultOpen?: boolean
}

export function ZoneDetailSection({
  icon: Icon,
  title,
  description,
  action,
  children,
  className,
  defaultOpen = true,
}: ZoneDetailSectionProps) {
  return (
    <Collapsible
      className={cn('group border-border/60 overflow-hidden rounded-xl border bg-card', className)}
      defaultOpen={defaultOpen}
    >
      <div className="border-border/60 flex items-stretch border-b">
        <CollapsibleTrigger className="hover:bg-muted/40 flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left transition-colors">
          <span className="bg-muted/60 text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/60 [&>svg]:size-4">
            <Icon aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium leading-tight">{title}</div>
            {description ? (
              <p className="text-muted-foreground text-[11px] leading-tight">{description}</p>
            ) : null}
          </div>
          <ChevronDown
            aria-hidden
            className="text-muted-foreground size-4 shrink-0 transition-transform duration-200 group-data-[panel-open]:rotate-180"
          />
        </CollapsibleTrigger>
        {action ? (
          <div className="border-border/60 flex shrink-0 items-center border-s px-2">{action}</div>
        ) : null}
      </div>
      <CollapsiblePanel>
        <div className="min-w-0 max-w-full overflow-x-auto">{children}</div>
      </CollapsiblePanel>
    </Collapsible>
  )
}
