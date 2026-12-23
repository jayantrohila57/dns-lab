/**
 * Global records list (domain layer).
 *
 * API strategy: the backend has no single “all records” endpoint. It exposes
 * `GET /api/dns/zones` and per-zone `GET /api/dns/zones/{zone}/records` (see
 * `apps/api/internal/server/server.go`). At lab scale we aggregate by listing
 * zones, then fetching each zone’s records in parallel—the same pattern as the
 * overview dashboard (`zonesQueryOptions` + `zoneRecordsQueryOptions`).
 */
import type { ZoneRecord, ZoneView } from '@/lib/api/schemas'
import { classifyZoneKind, type ZoneKind } from '@/lib/overview/zones'
import {
  defaultZoneRecordFilters,
  distinctRecordTypes,
  filterZoneRecords,
  type RecordAccessFilter,
  type ZoneRecordFilterState,
} from '@/lib/records/record-filters'

export type RecordWithZone = ZoneRecord & {
  /** Zone FQDN from the zone view (`ZoneView.name`). */
  zone: string
  kind: ZoneKind
}

export type RecordsListSortKey = 'zone' | 'name' | 'type' | 'ttl'

export type GlobalRecordFilterState = ZoneRecordFilterState & {
  zone: 'all' | string
  kind: 'all' | ZoneKind
}

export const defaultGlobalRecordFilters: GlobalRecordFilterState = {
  ...defaultZoneRecordFilters,
  zone: 'all',
  kind: 'all',
}

export function flattenZoneViews(views: ZoneView[]): RecordWithZone[] {
  const rows: RecordWithZone[] = []
  for (const view of views) {
    const kind = classifyZoneKind(view.name)
    for (const record of view.records) {
      rows.push({ ...record, zone: view.name, kind })
    }
  }
  return rows
}

function compareRecordRows(a: RecordWithZone, b: RecordWithZone): number {
  return (
    a.name.localeCompare(b.name) || a.type.localeCompare(b.type) || a.value.localeCompare(b.value)
  )
}

export function sortRecordsWithZone(
  records: RecordWithZone[],
  sortBy: RecordsListSortKey = 'zone',
): RecordWithZone[] {
  return [...records].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return compareRecordRows(a, b) || a.zone.localeCompare(b.zone)
      case 'type':
        return (
          a.type.localeCompare(b.type) || a.zone.localeCompare(b.zone) || compareRecordRows(a, b)
        )
      case 'ttl':
        return a.ttl - b.ttl || a.zone.localeCompare(b.zone) || compareRecordRows(a, b)
      default:
        return a.zone.localeCompare(b.zone) || compareRecordRows(a, b)
    }
  })
}

/** Flatten zone views and apply the default cross-zone sort (zone, then name/type/value). */
export function aggregateRecordsFromViews(views: ZoneView[]): RecordWithZone[] {
  return sortRecordsWithZone(flattenZoneViews(views))
}

export function filterRecordsWithZone(
  records: RecordWithZone[],
  filters: GlobalRecordFilterState,
): RecordWithZone[] {
  const scoped = records.filter((record) => {
    if (filters.zone !== 'all' && record.zone !== filters.zone) {
      return false
    }
    if (filters.kind !== 'all' && record.kind !== filters.kind) {
      return false
    }
    return true
  })

  const zoneFilters: ZoneRecordFilterState = {
    search: filters.search,
    type: filters.type,
    access: filters.access,
  }
  return filterZoneRecords(scoped, zoneFilters) as RecordWithZone[]
}

export function distinctZoneNames(records: RecordWithZone[]): string[] {
  const zones = new Set<string>()
  for (const record of records) {
    zones.add(record.zone)
  }
  return [...zones].sort((a, b) => a.localeCompare(b))
}

export { distinctRecordTypes, type RecordAccessFilter }
