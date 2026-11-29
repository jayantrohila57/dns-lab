import { describe, expect, it } from 'vitest'
import { filterZonesByKind } from '@/lib/zones/zone-list-filters'

const zones = [
  { name: 'infra.test.', serial: 1, revision: 'a', record_count: 10 },
  { name: '2.0.192.in-addr.arpa.', serial: 2, revision: 'b', record_count: 5 },
]

describe('filterZonesByKind', () => {
  it('returns all zones', () => {
    expect(filterZonesByKind(zones, 'all')).toHaveLength(2)
  })

  it('filters forward zones', () => {
    expect(filterZonesByKind(zones, 'forward')).toHaveLength(1)
  })

  it('filters reverse zones', () => {
    expect(filterZonesByKind(zones, 'reverse')).toHaveLength(1)
  })
})
