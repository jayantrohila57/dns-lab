import { FileKey2, Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { ParsedSoa } from '@/lib/zones/soa-parse'
import { formatDnsIntervalSeconds, formatSoaMailbox } from '@/lib/zones/soa-parse'
import { zoneDetailCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import {
  type ZoneDetailKvRow,
  ZoneDetailKvTable,
} from '@/pages/zones/zone-detail/zone-detail-kv-table'
import { ZoneDetailSection } from '@/pages/zones/zone-detail/zone-detail-section'

const SOA_FIELD_HELP: Record<string, string> = {
  mname: 'Primary nameserver for this zone.',
  rname: 'Responsible mailbox (admin contact).',
  serial: 'Zone version used by secondaries when polling for updates.',
  refresh: 'How often secondaries check the primary for a new serial.',
  retry: 'Wait time after a failed refresh attempt.',
  expire: 'How long secondaries may serve stale data if the primary is unreachable.',
  minimum: 'Negative caching TTL (NXDOMAIN / NODATA).',
}

function SoaLabel({ label, helpKey }: { label: string; helpKey: keyof typeof SOA_FIELD_HELP }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground inline-flex size-4 shrink-0 items-center justify-center rounded-sm"
              />
            }
          >
            <Info aria-hidden className="size-3" />
            <span className="sr-only">{label} help</span>
          </TooltipTrigger>
          <TooltipContent className="max-w-56 text-left text-xs leading-snug" side="top">
            {SOA_FIELD_HELP[helpKey]}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </span>
  )
}

function soaRows(soa: ParsedSoa): ZoneDetailKvRow[] {
  return [
    {
      id: 'mname',
      label: <SoaLabel helpKey="mname" label="Primary nameserver" />,
      value: <span className="font-mono text-[11px]">{soa.mname}</span>,
    },
    {
      id: 'rname',
      label: <SoaLabel helpKey="rname" label="Mailbox" />,
      value: <span className="font-mono text-[11px]">{formatSoaMailbox(soa.rname)}</span>,
    },
    {
      id: 'serial',
      label: <SoaLabel helpKey="serial" label="Serial" />,
      value: <span className="tabular-nums">{soa.serial.toLocaleString()}</span>,
    },
    {
      id: 'refresh',
      label: <SoaLabel helpKey="refresh" label="Refresh" />,
      value: formatDnsIntervalSeconds(soa.refresh),
    },
    {
      id: 'retry',
      label: <SoaLabel helpKey="retry" label="Retry" />,
      value: formatDnsIntervalSeconds(soa.retry),
    },
    {
      id: 'expire',
      label: <SoaLabel helpKey="expire" label="Expire" />,
      value: formatDnsIntervalSeconds(soa.expire),
    },
    {
      id: 'minimum',
      label: <SoaLabel helpKey="minimum" label="Minimum TTL" />,
      value: formatDnsIntervalSeconds(soa.minimum),
    },
  ]
}

type ZoneDetailSoaTableProps = {
  loading: boolean
  soa: ParsedSoa | null
  malformed: boolean
}

export function ZoneDetailSoaTable({ loading, soa, malformed }: ZoneDetailSoaTableProps) {
  const rows = soa && !loading ? soaRows(soa) : []

  return (
    <ZoneDetailSection
      description={zoneDetailCardDescriptions.soa}
      icon={FileKey2}
      title="SOA record"
    >
      {malformed && !loading ? (
        <p className="text-muted-foreground border-border/60 border-b px-4 py-2 text-[11px]">
          Apex SOA is present but RDATA could not be parsed.
        </p>
      ) : null}
      {!loading && !soa ? (
        <p className="text-muted-foreground px-4 py-4 text-xs">No SOA record at the zone apex.</p>
      ) : (
        <ZoneDetailKvTable loading={loading} rows={rows} skeletonRows={7} />
      )}
    </ZoneDetailSection>
  )
}
