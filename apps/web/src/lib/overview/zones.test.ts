import { describe, expect, it } from 'vitest'
import { classifyZoneKind, computeDualZoneMetrics } from '@/lib/overview/zones'

describe('zone classification', () => {
  it('detects reverse in-addr.arpa zones', () => {
    expect(classifyZoneKind('2.0.192.in-addr.arpa.')).toBe('reverse')
  })

  it('detects reverse ip6.arpa zones', () => {
    expect(classifyZoneKind('0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa.')).toBe(
      'reverse',
    )
  })

  it('treats other zones as forward', () => {
    expect(classifyZoneKind('infra.test.')).toBe('forward')
  })

  it('computes dual metrics', () => {
    const metrics = computeDualZoneMetrics([
      { name: 'infra.test.', record_count: 10, revision: 'a', serial: 1 },
      { name: '2.0.192.in-addr.arpa.', record_count: 5, revision: 'b', serial: 2 },
    ])
    expect(metrics.forward.zones).toBe(1)
    expect(metrics.reverse.records).toBe(5)
    expect(metrics.forwardShare).toBeCloseTo(10 / 15)
  })
})
