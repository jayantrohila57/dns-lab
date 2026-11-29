import type { ZoneRecord, ZoneView } from '@/lib/api/schemas'
import { aggregateRecordTypes, countEditableRecords } from '@/lib/overview/records'
import { classifyZoneKind, type ZoneKind } from '@/lib/overview/zones'
import { type ParsedSoa, parseSoaRdata } from '@/lib/zones/soa-parse'

export type ZoneDetailMetadata = {
  fqdn: string
  kind: ZoneKind
  serial: number
  recordCount: number
  revision: string
  soa: ParsedSoa | null
  primaryNs: string | null
  mailbox: string | null
  soaRecord: ZoneRecord | null
}

export type AddressComposition = {
  address: number
  other: number
  total: number
}

const ADDRESS_TYPES = new Set(['A', 'AAAA'])

export function findZoneSoaRecord(records: ZoneRecord[], zoneFqdn: string): ZoneRecord | null {
  const apex = zoneFqdn.endsWith('.') ? zoneFqdn : `${zoneFqdn}.`
  return records.find((r) => r.type.toUpperCase() === 'SOA' && r.name === apex) ?? null
}

export function extractZoneDetailMetadata(view: ZoneView): ZoneDetailMetadata {
  const soaRecord = findZoneSoaRecord(view.records, view.name)
  const soa = soaRecord ? parseSoaRdata(soaRecord.value) : null

  return {
    fqdn: view.name,
    kind: classifyZoneKind(view.name),
    serial: view.serial,
    recordCount: view.record_count,
    revision: view.revision,
    soa,
    primaryNs: soa?.mname ?? null,
    mailbox: soa?.rname ?? null,
    soaRecord,
  }
}

export function computeAddressComposition(records: ZoneRecord[]): AddressComposition {
  let address = 0
  for (const record of records) {
    if (ADDRESS_TYPES.has(record.type.toUpperCase())) {
      address += 1
    }
  }
  const total = records.length
  return { address, other: Math.max(0, total - address), total }
}

export function filterNameserverRecords(records: ZoneRecord[]): ZoneRecord[] {
  return records
    .filter((r) => r.type.toUpperCase() === 'NS')
    .sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value))
}

export function previewZoneRecords(records: ZoneRecord[], limit = 5): ZoneRecord[] {
  return [...records]
    .sort((a, b) => a.name.localeCompare(b.name) || a.type.localeCompare(b.type))
    .slice(0, limit)
}

export function truncateRevisionHash(revision: string, head = 10, tail = 6): string {
  if (revision.length <= head + tail + 1) {
    return revision
  }
  return `${revision.slice(0, head)}…${revision.slice(-tail)}`
}

export function zoneRecordTypeBreakdown(records: ZoneRecord[]) {
  return aggregateRecordTypes(records)
}

export function zonePermissionCounts(records: ZoneRecord[]) {
  return countEditableRecords(records)
}
