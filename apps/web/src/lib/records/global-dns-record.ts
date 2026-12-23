import type { ZoneRecord } from '@/lib/api/schemas'

/** Zone record flattened for the global DNS records list. */
export type GlobalDnsRecord = ZoneRecord & {
  zoneName: string
}
