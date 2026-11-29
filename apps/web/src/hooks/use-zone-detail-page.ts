import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { zoneRecordsQueryOptions } from '@/lib/api/queries'
import { queryKeys } from '@/lib/api/query-keys'
import {
  computeAddressComposition,
  extractZoneDetailMetadata,
  filterNameserverRecords,
  previewZoneRecords,
  zonePermissionCounts,
  zoneRecordTypeBreakdown,
} from '@/lib/zones/zone-detail'
import { zoneFqdnFromRouteParam } from '@/lib/zones/zone-fqdn'

export function useZoneDetailPage(zoneParam: string | undefined) {
  const queryClient = useQueryClient()
  const fqdn = useMemo(() => (zoneParam ? zoneFqdnFromRouteParam(zoneParam) : ''), [zoneParam])

  const zoneQuery = useQuery({
    ...zoneRecordsQueryOptions(fqdn),
    placeholderData: (previous) => previous,
  })

  const metadata = useMemo(
    () => (zoneQuery.data ? extractZoneDetailMetadata(zoneQuery.data) : null),
    [zoneQuery.data],
  )

  const permissions = useMemo(
    () => (zoneQuery.data ? zonePermissionCounts(zoneQuery.data.records) : null),
    [zoneQuery.data],
  )

  const addressMix = useMemo(
    () => (zoneQuery.data ? computeAddressComposition(zoneQuery.data.records) : null),
    [zoneQuery.data],
  )

  const recordTypes = useMemo(
    () => (zoneQuery.data ? zoneRecordTypeBreakdown(zoneQuery.data.records) : []),
    [zoneQuery.data],
  )

  const nameservers = useMemo(
    () => (zoneQuery.data ? filterNameserverRecords(zoneQuery.data.records) : []),
    [zoneQuery.data],
  )

  const previewRecords = useMemo(
    () => (zoneQuery.data ? previewZoneRecords(zoneQuery.data.records, 5) : []),
    [zoneQuery.data],
  )

  const lastUpdated = zoneQuery.dataUpdatedAt > 0 ? new Date(zoneQuery.dataUpdatedAt) : null
  const isInitialLoading = zoneQuery.isPending && zoneQuery.data === undefined

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.zoneRecords(fqdn) })
  }, [queryClient, fqdn])

  return {
    fqdn,
    zoneParam: zoneParam ?? '',
    view: zoneQuery.data,
    metadata,
    permissions,
    addressMix,
    recordTypes,
    nameservers,
    previewRecords,
    error: zoneQuery.error,
    isError: zoneQuery.isError,
    isFetching: zoneQuery.isFetching,
    isInitialLoading,
    lastUpdated,
    refetch,
  }
}
