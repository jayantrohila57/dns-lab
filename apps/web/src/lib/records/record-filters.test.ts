import { describe, expect, it } from 'vitest'
import type { ZoneRecord } from '@/lib/api/schemas'
import { filterZoneRecords } from '@/lib/records/record-filters'

const records: ZoneRecord[] = [
  {
    class: 'IN',
    editable: true,
    id: '1',
    name: 'app.infra.test.',
    ttl: 60,
    type: 'A',
    value: '127.0.0.1',
  },
  {
    class: 'IN',
    editable: false,
    id: '2',
    name: 'infra.test.',
    type: 'SOA',
    ttl: 60,
    value: 'soa',
  },
]

describe('filterZoneRecords', () => {
  it('matches name or value search', () => {
    expect(
      filterZoneRecords(records, { access: 'all', search: '127.0.0.1', type: 'all' }),
    ).toHaveLength(1)
  })

  it('filters protected records', () => {
    expect(
      filterZoneRecords(records, { access: 'protected', search: '', type: 'all' }),
    ).toHaveLength(1)
  })
})
