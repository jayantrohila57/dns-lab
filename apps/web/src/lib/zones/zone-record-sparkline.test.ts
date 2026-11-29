import { describe, expect, it } from 'vitest'
import {
  normalizeSparklineSeries,
  zoneRecordSparklineSeries,
} from '@/lib/zones/zone-record-sparkline'

describe('zoneRecordSparklineSeries', () => {
  const zones = [
    { name: 'infra.test.', serial: 8, revision: 'a', record_count: 11 },
    { name: '0.0.127.in-addr.arpa.', serial: 1, revision: 'b', record_count: 3 },
  ]

  it('builds sorted record counts', () => {
    expect(zoneRecordSparklineSeries(zones)).toEqual([3, 11])
  })

  it('filters forward zones', () => {
    expect(zoneRecordSparklineSeries(zones, 'forward')).toEqual([11, 11])
  })

  it('pads single-value series', () => {
    expect(normalizeSparklineSeries([5])).toEqual([5, 5])
  })
})
