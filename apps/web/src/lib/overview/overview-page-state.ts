export type OverviewPageBannerKind =
  | 'none'
  | 'initializing'
  | 'refreshing'
  | 'degraded'
  | 'critical'
  | 'info'

export type OverviewPageBanner = {
  kind: OverviewPageBannerKind
  title: string
  description?: string
}

export type OverviewPageBannerInput = {
  hasCachedData: boolean
  healthLoading: boolean
  healthErrored: boolean
  healthStatusWord: string
  zonesPending: boolean
  zonesError: boolean
  zonesErrorMessage?: string
  recordsLoading: boolean
  recordsPartial: boolean
  recordsUnavailable: boolean
  isRefreshing: boolean
  zoneCount: number
  zonesReady: boolean
}

const NONE: OverviewPageBanner = { kind: 'none', title: '' }

/** Single page-level banner; cards keep their own loading/error/empty UI. */
export function deriveOverviewPageBanner(input: OverviewPageBannerInput): OverviewPageBanner {
  if (input.healthErrored && input.zonesError) {
    return {
      kind: 'critical',
      title: 'Dashboard unavailable',
      description:
        'Health probes and the zone list could not be loaded. Check that the API is running and reachable.',
    }
  }

  if (input.zonesError) {
    return {
      kind: 'degraded',
      title: 'Zone data unavailable',
      description:
        input.zonesErrorMessage ??
        'The zone list failed to load. Zone metrics, charts, and the table may be empty.',
    }
  }

  if (input.healthErrored) {
    return {
      kind: 'degraded',
      title: 'Health checks unreachable',
      description:
        'Infrastructure probes could not be queried. Other widgets may still show zone data.',
    }
  }

  if (input.recordsUnavailable && input.zonesReady && input.zoneCount > 0) {
    return {
      kind: 'degraded',
      title: 'Record details unavailable',
      description:
        'Zone list loaded but per-zone record fetches failed. Counts use zone summaries only.',
    }
  }

  if (input.recordsPartial) {
    return {
      kind: 'degraded',
      title: 'Partial record data',
      description: 'Some zone record requests failed. Charts and counts reflect loaded zones only.',
    }
  }

  if (
    input.zonesReady &&
    input.healthStatusWord !== 'Healthy' &&
    !input.healthLoading &&
    !input.healthErrored
  ) {
    return {
      kind: 'degraded',
      title: `Infrastructure ${input.healthStatusWord.toLowerCase()}`,
      description:
        'One or more health probes are not passing. See Infrastructure Health for details.',
    }
  }

  return NONE
}

export function overviewPageAriaBusy(input: {
  healthLoading: boolean
  zonesPending: boolean
  recordsLoading: boolean
}): boolean {
  return input.healthLoading || input.zonesPending || input.recordsLoading
}
