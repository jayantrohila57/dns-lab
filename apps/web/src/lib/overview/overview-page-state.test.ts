import { describe, expect, it } from 'vitest'
import { deriveOverviewPageBanner } from '@/lib/overview/overview-page-state'

const base = {
  hasCachedData: true,
  healthLoading: false,
  healthErrored: false,
  healthStatusWord: 'Healthy',
  zonesPending: false,
  zonesError: false,
  recordsLoading: false,
  recordsPartial: false,
  recordsUnavailable: false,
  isRefreshing: false,
  zoneCount: 2,
  zonesReady: true,
} as const

describe('deriveOverviewPageBanner', () => {
  it('shows critical when health and zones both fail', () => {
    const banner = deriveOverviewPageBanner({
      ...base,
      healthErrored: true,
      zonesError: true,
    })
    expect(banner.kind).toBe('critical')
  })

  it('shows partial record degradation', () => {
    const banner = deriveOverviewPageBanner({ ...base, recordsPartial: true })
    expect(banner.title).toMatch(/Partial record/)
  })

  it('shows none when healthy and loaded', () => {
    expect(deriveOverviewPageBanner(base).kind).toBe('none')
  })
})
