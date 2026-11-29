import { describe, expect, it } from 'vitest'
import { computeZoneListStats } from '@/lib/zones/zone-list-stats'

describe('computeZoneListStats', () => {
  it('aggregates zone and record totals', () => {
    const stats = computeZoneListStats([
      { name: 'infra.test.', serial: 1, revision: 'a', record_count: 10 },
      { name: '2.0.192.in-addr.arpa.', serial: 2, revision: 'b', record_count: 5 },
    ])
    expect(stats.totalZones).toBe(2)
    expect(stats.dual.forward.zones).toBe(1)
    expect(stats.forwardZoneShare).toBeCloseTo(0.5)
    expect(stats.dual.forwardShare).toBeCloseTo(10 / 15)
  })
})
