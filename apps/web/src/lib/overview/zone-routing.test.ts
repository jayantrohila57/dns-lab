import { describe, expect, it } from 'vitest'
import { zoneRouteParam } from '@/lib/overview/zone-routing'

describe('zoneRouteParam', () => {
  it('removes a trailing dot', () => {
    expect(zoneRouteParam('infra.test.')).toBe('infra.test')
  })

  it('leaves names without a trailing dot unchanged', () => {
    expect(zoneRouteParam('infra.test')).toBe('infra.test')
  })
})
