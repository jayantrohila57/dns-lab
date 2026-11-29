import { Globe } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { RefreshTimeBadge } from '@/components/refresh-time-badge'
import { Separator } from '@/components/ui/separator'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import type { ZoneKind } from '@/lib/overview/zones'
import { cn } from '@/lib/utils'

const segmentClass = 'inline-flex min-w-0 items-center gap-1.5'

function MetaSeparator() {
  return <Separator className="h-3.5 shrink-0" orientation="vertical" />
}

type ZonePageMetaProps = {
  fqdn?: string | null
  kind?: ZoneKind | null
  updatedAt: Date | null
  className?: string
}

export function ZonePageMeta({ fqdn, kind, updatedAt, className }: ZonePageMetaProps) {
  const parts: ReactNode[] = []

  if (fqdn) {
    parts.push(
      <span className={segmentClass} key="fqdn">
        <Globe aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate font-mono">{fqdn}</span>
      </span>,
    )
  }

  if (kind) {
    parts.push(
      <span className={segmentClass} key="kind">
        <ZoneKindIcon className="size-3.5" kind={kind} />
        {kind === 'reverse' ? 'Reverse' : 'Forward'}
      </span>,
    )
  }

  parts.push(<RefreshTimeBadge key="updated" updatedAt={updatedAt} />)

  return (
    <div
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-2 text-xs font-normal text-muted-foreground',
        className,
      )}
    >
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 ? <MetaSeparator /> : null}
          {part}
        </Fragment>
      ))}
    </div>
  )
}
