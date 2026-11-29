import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'
import { formatQueryError } from '@/lib/api/errors'
import {
  apiHealthQueryOptions,
  dnsHealthQueryOptions,
  dnsReadyQueryOptions,
  zoneRecordsQueryOptions,
  zonesQueryOptions,
} from '@/lib/api/queries'
import { queryKeys } from '@/lib/api/query-keys'
import type { ZoneSummary, ZoneView } from '@/lib/api/schemas'
import { computeInfrastructureHealth } from '@/lib/overview/health'
import { deriveOverviewPageBanner } from '@/lib/overview/overview-page-state'
import {
  type QuerySnapshot,
  recordsDataLoading,
  recordsDataPartial,
  recordsDataUnavailable,
} from '@/lib/overview/partial-failures'
import {
  aggregateRecordTypes,
  countEditableRecords,
  mergeZoneRecords,
  zoneRecordBars,
} from '@/lib/overview/records'
import { computeDualZoneMetrics } from '@/lib/overview/zones'

export function useOverviewDashboard() {
  const queryClient = useQueryClient()
  const [manualRefreshAt, setManualRefreshAt] = useState<Date | null>(null)

  const apiHealth = useQuery(apiHealthQueryOptions())
  const dnsHealth = useQuery(dnsHealthQueryOptions())
  const dnsReady = useQuery(dnsReadyQueryOptions())
  const zones = useQuery(zonesQueryOptions())

  const zoneList = zones.data ?? []
  const recordQueries = useQueries({
    queries: zoneList.map((zone) => zoneRecordsQueryOptions(zone.name)),
  })

  const healthLoading =
    (apiHealth.isPending && !apiHealth.data) ||
    (dnsHealth.isPending && !dnsHealth.data) ||
    (dnsReady.isPending && !dnsReady.data)

  const health = useMemo(
    () => computeInfrastructureHealth(apiHealth.data, dnsHealth.data, dnsReady.data, healthLoading),
    [apiHealth.data, dnsHealth.data, dnsReady.data, healthLoading],
  )

  const recordSnapshots: QuerySnapshot[] = recordQueries.map((q) => ({
    isError: q.isError,
    isSuccess: q.isSuccess,
    isPending: q.isPending,
  }))

  const zoneViews = useMemo(
    () =>
      recordQueries.map((q) => (q.isSuccess ? q.data : undefined)).filter(Boolean) as ZoneView[],
    [recordQueries],
  )

  const recordsUnavailable = recordsDataUnavailable(zones.isError, zoneList.length, recordSnapshots)
  const recordsLoading = recordsDataLoading(zones.isError, zoneList.length, recordSnapshots)
  const recordsPartial = recordsDataPartial(recordSnapshots)

  const healthErrored = useMemo(() => {
    if (healthLoading) {
      return false
    }
    const hasProbeData =
      apiHealth.data !== undefined || dnsHealth.data !== undefined || dnsReady.data !== undefined
    if (hasProbeData) {
      return false
    }
    return apiHealth.isError || dnsHealth.isError || dnsReady.isError
  }, [
    healthLoading,
    apiHealth.data,
    apiHealth.isError,
    dnsHealth.data,
    dnsHealth.isError,
    dnsReady.data,
    dnsReady.isError,
  ])

  const mergedRecords = useMemo(() => mergeZoneRecords(zoneViews), [zoneViews])

  const editableCounts = useMemo(
    () => (recordsUnavailable ? null : countEditableRecords(mergedRecords)),
    [mergedRecords, recordsUnavailable],
  )

  const recordTypeBreakdown = useMemo(
    () => (recordsUnavailable ? [] : aggregateRecordTypes(mergedRecords)),
    [mergedRecords, recordsUnavailable],
  )

  const dualZones = useMemo(
    () => (zones.data ? computeDualZoneMetrics(zones.data) : null),
    [zones.data],
  )

  const zoneBars = useMemo(() => (zones.data ? zoneRecordBars(zones.data) : []), [zones.data])

  const totalRecordsFromZones = useMemo(
    () => zoneList.reduce((sum, z) => sum + z.record_count, 0),
    [zoneList],
  )

  const totalRecordsDetailed = recordsUnavailable ? null : mergedRecords.length

  const lastSuccessfulRefresh = useMemo(() => {
    const stamps = [
      apiHealth.dataUpdatedAt,
      dnsHealth.dataUpdatedAt,
      dnsReady.dataUpdatedAt,
      zones.dataUpdatedAt,
      ...recordQueries.map((q) => q.dataUpdatedAt),
    ].filter((t) => t > 0)
    if (stamps.length === 0) {
      return manualRefreshAt
    }
    const max = Math.max(...stamps)
    return new Date(max)
  }, [
    apiHealth.dataUpdatedAt,
    dnsHealth.dataUpdatedAt,
    dnsReady.dataUpdatedAt,
    zones.dataUpdatedAt,
    recordQueries,
    manualRefreshAt,
  ])

  const isRefreshing =
    apiHealth.isFetching ||
    dnsHealth.isFetching ||
    dnsReady.isFetching ||
    zones.isFetching ||
    recordQueries.some((q) => q.isFetching)

  const hasCachedData = useMemo(
    () =>
      apiHealth.data !== undefined ||
      dnsHealth.data !== undefined ||
      dnsReady.data !== undefined ||
      zones.data !== undefined,
    [apiHealth.data, dnsHealth.data, dnsReady.data, zones.data],
  )

  const zonesPending = zones.isPending && !zones.data
  const zonesReady = !zones.isError && !zonesPending

  const pageBanner = useMemo(
    () =>
      deriveOverviewPageBanner({
        hasCachedData,
        healthErrored,
        healthLoading,
        healthStatusWord: health.statusWord,
        isRefreshing,
        recordsLoading,
        recordsPartial,
        recordsUnavailable,
        zoneCount: zoneList.length,
        zonesError: zones.isError,
        zonesErrorMessage: zones.error ? formatQueryError(zones.error) : undefined,
        zonesPending,
        zonesReady,
      }),
    [
      hasCachedData,
      healthErrored,
      healthLoading,
      health.statusWord,
      isRefreshing,
      recordsLoading,
      recordsPartial,
      recordsUnavailable,
      zoneList.length,
      zones.error,
      zones.isError,
      zonesPending,
      zonesReady,
    ],
  )

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.overviewRoot })
    setManualRefreshAt(new Date())
  }, [queryClient])

  return {
    health,
    healthLoading,
    zones: {
      data: zones.data as ZoneSummary[] | undefined,
      isPending: zones.isPending && !zones.data,
      isError: zones.isError,
      error: zones.error,
    },
    recordQueries,
    recordsUnavailable,
    recordsLoading,
    recordsPartial,
    healthErrored,
    editableCounts,
    recordTypeBreakdown,
    dualZones,
    zoneBars,
    totalRecordsFromZones,
    totalRecordsDetailed,
    lastSuccessfulRefresh,
    isRefreshing,
    refetchAll,
    pageBanner,
    hasCachedData,
  }
}
