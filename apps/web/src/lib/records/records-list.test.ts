import { describe, expect, it } from 'vitest'
import type { ZoneView } from '@/lib/api/schemas'
import {
  aggregateRecordsFromViews,
  filterRecordsWithZone,
  flattenZoneViews,
  sortRecordsWithZone,
} from '@/lib/records/records-list'

const forwardView: ZoneView = {
  name: 'infra.test.',
  record_count: 2,
  records: [
    {
      class: 'IN',
      editable: true,
      id: 'f1',
      name: 'app.infra.test.',
      ttl: 60,
      type: 'A',
      value: '127.0.0.1',
    },
    {
      class: 'IN',
      editable: false,
      id: 'f2',
      name: 'infra.test.',
      ttl: 3600,
      type: 'SOA',
      value: 'soa',
    },
  ],
  revision: 'r1',
  serial: 1,
}

const reverseView: ZoneView = {
  name: '127.in-addr.arpa.',
  record_count: 1,
  records: [
    {
      class: 'IN',
      editable: true,
      id: 'r1',
      name: '1.0.0.127.in-addr.arpa.',
      ttl: 300,
      type: 'PTR',
      value: 'host.',
    },
  ],
  revision: 'r2',
  serial: 2,
}

describe('records-list', () => {
  it('flattens views with zone fqdn and kind', () => {
    const rows = flattenZoneViews([reverseView, forwardView])
    expect(rows).toHaveLength(3)
    expect(rows.find((r) => r.id === 'r1')).toMatchObject({
      zone: '127.in-addr.arpa.',
      kind: 'reverse',
      type: 'PTR',
    })
    expect(rows.find((r) => r.id === 'f1')).toMatchObject({
      zone: 'infra.test.',
      kind: 'forward',
    })
  })

  it('sorts by zone then name by default', () => {
    const sorted = aggregateRecordsFromViews([forwardView, reverseView])
    expect(sorted[0]?.zone).toBe('127.in-addr.arpa.')
    expect(sorted.map((r) => r.id)).toEqual(['r1', 'f1', 'f2'])
  })

  it('sorts by ttl when requested', () => {
    const sorted = sortRecordsWithZone(flattenZoneViews([forwardView]), 'ttl')
    expect(sorted.map((r) => r.id)).toEqual(['f1', 'f2'])
  })

  it('filters by zone, kind, and record filters', () => {
    const rows = flattenZoneViews([forwardView, reverseView])
    const forwardOnly = filterRecordsWithZone(rows, {
      access: 'all',
      kind: 'forward',
      search: '',
      type: 'all',
      zone: 'all',
    })
    expect(forwardOnly).toHaveLength(2)

    const ptrSearch = filterRecordsWithZone(rows, {
      access: 'all',
      kind: 'all',
      search: 'host.',
      type: 'all',
      zone: 'all',
    })
    expect(ptrSearch).toHaveLength(1)
    expect(ptrSearch[0]?.id).toBe('r1')
  })
})
