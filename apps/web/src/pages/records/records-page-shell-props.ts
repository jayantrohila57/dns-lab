import type { ZoneSummary } from '@/lib/api/schemas'
import type { GlobalDnsRecord } from '@/lib/records/global-dns-record'

export type { GlobalDnsRecord }

export type RecordListStats = {
  totalRecords: number
  editable: number
  protected: number
  zoneCount: number
}

/** Props for the global authoritative records table (built by parallel workstream). */
export type RecordsAuthoritativeTableProps = {
  records: GlobalDnsRecord[] | undefined
  zones: ZoneSummary[] | undefined
  loading: boolean
  isRefreshing?: boolean
  error: boolean
  recordsPartial?: boolean
  onRetry: () => void
}

/** Props for the records summary stat row above the table. */
export type RecordsStatsRowProps = {
  loading: boolean
  stats: RecordListStats | null
  records?: GlobalDnsRecord[]
}
