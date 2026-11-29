import { describe, expect, it } from 'vitest'
import type { ZoneRecord } from '@/lib/api/schemas'
import {
  aggregateRecordTypes,
  countEditableRecords,
  recordTypeColor,
  zoneRecordBars,
} from '@/lib/overview/records'

const sample: ZoneRecord[] = [
  { class: 'IN', editable: true, id: '1', name: 'a', ttl: 300, type: 'A', value: '1' },
  { class: 'IN', editable: false, id: '2', name: 'b', ttl: 300, type: 'A', value: '2' },
  { class: 'IN', editable: true, id: '3', name: 'c', ttl: 300, type: 'MX', value: '10 mail' },
]

describe('record aggregation', () => {
  it('counts editable vs protected', () => {
    expect(countEditableRecords(sample)).toEqual({ editable: 2, protected: 1 })
  })

  it('aggregates types with colors', () => {
    const rows = aggregateRecordTypes(sample)
    expect(rows.find((r) => r.type === 'A')?.count).toBe(2)
    expect(recordTypeColor('MX')).toContain('orange')
  })

  it('sorts zone bars descending', () => {
    const bars = zoneRecordBars([
      { name: 'a.', record_count: 1 },
      { name: 'b.', record_count: 5 },
    ])
    expect(bars[0]?.name).toBe('b.')
    expect(bars[0]?.percent).toBeCloseTo((5 / 6) * 100)
  })
})
