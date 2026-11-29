import { Copy, Settings2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import { formatSoaMailbox } from '@/lib/zones/soa-parse'
import {
  type AddressComposition,
  truncateRevisionHash,
  type ZoneDetailMetadata,
} from '@/lib/zones/zone-detail'
import { zoneDetailCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import {
  type ZoneDetailKvRow,
  ZoneDetailKvTable,
} from '@/pages/zones/zone-detail/zone-detail-kv-table'
import { ZoneDetailSection } from '@/pages/zones/zone-detail/zone-detail-section'

type ZoneDetailSummaryTableProps = {
  loading: boolean
  metadata: ZoneDetailMetadata | null
  permissions: { editable: number; protected: number } | null
  addressMix: AddressComposition | null
  onCopyRevision: () => void
}

function buildSummaryRows(
  metadata: ZoneDetailMetadata,
  permissions: { editable: number; protected: number } | null,
  addressMix: AddressComposition | null,
  onCopyRevision: () => void,
): ZoneDetailKvRow[] {
  const kindLabel = metadata.kind === 'reverse' ? 'Reverse' : 'Forward'

  const rows: ZoneDetailKvRow[] = [
    {
      id: 'name',
      label: 'Zone name',
      value: <span className="font-mono">{metadata.fqdn}</span>,
    },
    {
      id: 'kind',
      label: 'Classification',
      value: (
        <Badge className="gap-1 font-normal" size="sm" variant="outline">
          <ZoneKindIcon className="size-3" kind={metadata.kind} />
          {kindLabel}
        </Badge>
      ),
    },
    {
      id: 'records',
      label: 'Total records',
      value: <span className="tabular-nums">{metadata.recordCount.toLocaleString()}</span>,
    },
    {
      id: 'serial',
      label: 'SOA serial',
      value: <span className="tabular-nums">{metadata.serial.toLocaleString()}</span>,
    },
  ]

  if (permissions) {
    rows.push(
      {
        id: 'editable',
        label: 'Editable records',
        value: <span className="tabular-nums">{permissions.editable.toLocaleString()}</span>,
      },
      {
        id: 'protected',
        label: 'Protected records',
        value: <span className="tabular-nums">{permissions.protected.toLocaleString()}</span>,
      },
    )
  }

  if (addressMix) {
    rows.push(
      {
        id: 'address',
        label: 'Address records (A/AAAA)',
        value: <span className="tabular-nums">{addressMix.address.toLocaleString()}</span>,
      },
      {
        id: 'other',
        label: 'Other record types',
        value: <span className="tabular-nums">{addressMix.other.toLocaleString()}</span>,
      },
    )
  }

  rows.push({
    id: 'revision',
    label: 'Revision hash',
    value: (
      <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px]">
        <span title={metadata.revision}>{truncateRevisionHash(metadata.revision)}</span>
        <Button
          aria-label="Copy revision hash"
          onClick={onCopyRevision}
          size="icon-sm"
          variant="ghost"
        >
          <Copy className="size-3.5" />
        </Button>
      </span>
    ),
  })

  rows.push({
    id: 'primary-ns',
    label: 'Primary nameserver',
    value: metadata.primaryNs ? (
      <span className="font-mono text-[11px]">{metadata.primaryNs}</span>
    ) : (
      <span className="text-muted-foreground">Unavailable</span>
    ),
  })

  rows.push({
    id: 'admin',
    label: 'Responsible party',
    value: metadata.mailbox ? (
      <span className="font-mono text-[11px]">{formatSoaMailbox(metadata.mailbox)}</span>
    ) : (
      <span className="text-muted-foreground">Unavailable</span>
    ),
  })

  return rows
}

export function ZoneDetailSummaryTable({
  loading,
  metadata,
  permissions,
  addressMix,
  onCopyRevision,
}: ZoneDetailSummaryTableProps) {
  const rows =
    metadata && !loading ? buildSummaryRows(metadata, permissions, addressMix, onCopyRevision) : []

  return (
    <ZoneDetailSection
      description={zoneDetailCardDescriptions.config}
      icon={Settings2}
      title="Zone summary"
    >
      <ZoneDetailKvTable loading={loading} rows={rows} skeletonRows={10} />
    </ZoneDetailSection>
  )
}
