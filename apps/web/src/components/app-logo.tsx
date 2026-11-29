import { Waypoints } from 'lucide-react'
import type { ReactElement } from 'react'
import { useSidebar } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

type AppLogoProps = {
  className?: string
  /** Force icon-only layout (defaults to sidebar collapsed state on desktop). */
  iconOnly?: boolean
}

export function AppLogo({ className, iconOnly }: AppLogoProps): ReactElement {
  const { isMobile, state } = useSidebar()
  const showIconOnly = iconOnly ?? (!isMobile && state === 'collapsed')

  return (
    <span className={cn('flex min-w-0 items-center gap-2', className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Waypoints aria-hidden className="size-4" />
      </span>
      {showIconOnly ? null : (
        <span className="grid min-w-0 flex-1 gap-0.5 text-start leading-tight">
          <span className="truncate font-semibold text-sidebar-foreground text-sm">
            DNS Manager
          </span>
          <span className="truncate text-muted-foreground text-xs">
            Infrastructure & Networking
          </span>
        </span>
      )}
    </span>
  )
}
