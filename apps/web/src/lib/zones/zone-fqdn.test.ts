import { describe, expect, it } from 'vitest'
import { zoneFqdnFromRouteParam, zoneParamFromFqdn } from '@/lib/zones/zone-fqdn'

describe('zone FQDN routing', () => {
  it('adds trailing dot from route param', () => {
    expect(zoneFqdnFromRouteParam('infra.test')).toBe('infra.test.')
    expect(zoneFqdnFromRouteParam('0.0.127.in-addr.arpa')).toBe('0.0.127.in-addr.arpa.')
  })

  it('round-trips params', () => {
    expect(zoneParamFromFqdn(zoneFqdnFromRouteParam('infra.test'))).toBe('infra.test')
  })
})
