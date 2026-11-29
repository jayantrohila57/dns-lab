import type { ZoneRecord } from '@/lib/api/schemas'

export type RecordAccessFilter = 'all' | 'editable' | 'protected'

export type ZoneRecordFilterState = {
  search: string
  type: string
  access: RecordAccessFilter
}

export const defaultZoneRecordFilters: ZoneRecordFilterState = {
  search: '',
  type: 'all',
  access: 'all',
}

export function filterZoneRecords(
  records: ZoneRecord[],
  filters: ZoneRecordFilterState,
): ZoneRecord[] {
  const q = filters.search.trim().toLowerCase()
  return records.filter((record) => {
    if (filters.type !== 'all' && record.type.toUpperCase() !== filters.type.toUpperCase()) {
      return false
    }
    if (filters.access === 'editable' && !record.editable) {
      return false
    }
    if (filters.access === 'protected' && record.editable) {
      return false
    }
    if (q) {
      const haystack = `${record.name} ${record.value}`.toLowerCase()
      if (!haystack.includes(q)) {
        return false
      }
    }
    return true
  })
}

export function distinctRecordTypes(records: ZoneRecord[]): string[] {
  const types = new Set<string>()
  for (const record of records) {
    types.add(record.type.toUpperCase())
  }
  return [...types].sort((a, b) => a.localeCompare(b))
}
