import { describe, expect, it } from 'vitest'
import { zoneScopedPageTitle } from '@/lib/zones/page-title'

describe('zoneScopedPageTitle', () => {
  it('formats section title with route param', () => {
    expect(zoneScopedPageTitle('Zone', 'infra.test')).toBe('Zone - infra.test.')
  })

  it('formats with authoritative fqdn', () => {
    expect(zoneScopedPageTitle('Zone', 'infra.test.')).toBe('Zone - infra.test.')
  })
})
