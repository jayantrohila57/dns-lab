import type { ZoneRecord, ZoneView } from '@/lib/api/schemas'

export const RECORD_TYPE_COLORS: Record<string, string> = {
  A: 'var(--color-blue-500)',
  AAAA: 'var(--color-violet-500)',
  CNAME: 'var(--color-cyan-500)',
  MX: 'var(--color-orange-500)',
  TXT: 'var(--color-amber-500)',
  NS: 'var(--color-emerald-500)',
  SOA: 'var(--color-slate-500)',
  PTR: 'var(--color-pink-500)',
  SRV: 'var(--color-indigo-500)',
  CAA: 'var(--color-teal-500)',
}

export const OTHER_RECORD_COLOR = 'var(--muted-foreground)'

export type RecordTypeBucket = {
  type: string
  count: number
  percent: number
  color: string
}

export function recordTypeColor(type: string): string {
  return RECORD_TYPE_COLORS[type.toUpperCase()] ?? OTHER_RECORD_COLOR
}

export function aggregateRecordTypes(records: ZoneRecord[]): RecordTypeBucket[] {
  const counts = new Map<string, number>()
  for (const record of records) {
    const type = record.type.toUpperCase()
    counts.set(type, (counts.get(type) ?? 0) + 1)
  }

  const total = records.length
  if (total === 0) {
    return []
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => ({
      type,
      count,
      percent: (count / total) * 100,
      color: recordTypeColor(type),
    }))
}

export function countEditableRecords(records: ZoneRecord[]): {
  editable: number
  protected: number
} {
  let editable = 0
  let protectedCount = 0
  for (const record of records) {
    if (record.editable) {
      editable += 1
    } else {
      protectedCount += 1
    }
  }
  return { editable, protected: protectedCount }
}

export function mergeZoneRecords(views: Array<ZoneView | undefined>): ZoneRecord[] {
  const merged: ZoneRecord[] = []
  for (const view of views) {
    if (view) {
      merged.push(...view.records)
    }
  }
  return merged
}

export type ZoneBarItem = {
  name: string
  value: number
  percent: number
}

export function zoneRecordBars(
  zones: Array<{ name: string; record_count: number }>,
): ZoneBarItem[] {
  const total = zones.reduce((sum, z) => sum + z.record_count, 0)
  if (total === 0) {
    return zones.map((z) => ({ name: z.name, value: z.record_count, percent: 0 }))
  }
  return [...zones]
    .sort((a, b) => b.record_count - a.record_count)
    .map((z) => ({
      name: z.name,
      value: z.record_count,
      percent: (z.record_count / total) * 100,
    }))
}
