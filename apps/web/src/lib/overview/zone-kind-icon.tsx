import { Globe, RotateCcw, type LucideIcon } from 'lucide-react'
import type { ZoneKind } from '@/lib/overview/zones'
import { cn } from '@/lib/utils'

const ZONE_KIND_ICONS: Record<ZoneKind, LucideIcon> = {
  forward: Globe,
  reverse: RotateCcw,
}

export function ZoneKindIcon({
  kind,
  className,
}: {
  kind: ZoneKind
  className?: string
}) {
  const Icon = ZONE_KIND_ICONS[kind]
  return <Icon aria-hidden className={cn('shrink-0', className)} />
}