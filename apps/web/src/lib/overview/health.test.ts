import { describe, expect, it } from 'vitest'
import { computeInfrastructureHealth, probeLabel } from '@/lib/overview/health'

describe('infrastructure health', () => {
  it('reports healthy when all probes pass', () => {
    const result = computeInfrastructureHealth(
      { state: 'pass', data: { status: 'ok' } },
      { state: 'pass', data: { service: 'coredns', status: 'healthy' } },
      { state: 'pass', data: { service: 'coredns', status: 'ready' } },
      false,
    )
    expect(result.passing).toBe(3)
    expect(result.statusWord).toBe('Healthy')
  })

  it('reports unavailable when all fail', () => {
    const result = computeInfrastructureHealth(
      { state: 'fail', message: 'down', status: 503 },
      { state: 'fail', message: 'down', status: 503 },
      { state: 'fail', message: 'down', status: 503 },
      false,
    )
    expect(result.passing).toBe(0)
    expect(result.statusWord).toBe('Unavailable')
  })

  it('labels probes', () => {
    expect(probeLabel({ state: 'pass', data: { status: 'ok' } })).toBe('Passing')
    expect(probeLabel({ state: 'fail', message: 'x', status: 500 })).toBe('Failing')
  })
})
