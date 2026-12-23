import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { zoneRecordsQueryOptions, zonesQueryOptions } from '@/lib/api/queries'
import { queryKeys } from '@/lib/api/query-keys'
import type { ZoneSummary, ZoneView } from '@/lib/api/schemas'
import {
  type QuerySnapshot,
  recordsDataLoading,
  recordsDataPartial,
  recordsDataUnavailable,
} from '@/lib/overview/partial-failures'
import { countEditableRecords } from '@/lib/overview/records'
import type { GlobalDnsRecord } from '@/lib/records/global-dns-record'
import { aggregateRecordsFromViews } from '@/lib/records/records-list'
import type { RecordListStats } from '@/pages/records/records-page-shell-props'

function flattenZoneRecords(views: ZoneView[]): GlobalDnsRecord[] {
  return aggregateRecordsFromViews(views).map(({ zone, ...record }) => ({
    ...record,
    zoneName: zone,
  }))
}

export function computeRecordListStats(
  records: GlobalDnsRecord[],
  zoneCount: number,
): RecordListStats {
  const { editable, protected: protectedCount } = countEditableRecords(records)
  return {
    totalRecords: records.length,
    editable,
    protected: protectedCount,
    zoneCount,
  }
}

export function useRecordsPage() {
  const queryClient = useQueryClient()
  const zonesQuery = useQuery(zonesQueryOptions())

  const zoneList = zonesQuery.data ?? []
  const recordQueries = useQueries({
    queries: zoneList.map((zone) => zoneRecordsQueryOptions(zone.name)),
  })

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

  const recordsUnavailable = recordsDataUnavailable(
    zonesQuery.isError,
    zoneList.length,
    recordSnapshots,
  )
  const recordsLoading = recordsDataLoading(zonesQuery.isError, zoneList.length, recordSnapshots)
  const recordsPartial = recordsDataPartial(recordSnapshots)

  const records = useMemo(
    () => (recordsUnavailable ? undefined : flattenZoneRecords(zoneViews)),
    [recordsUnavailable, zoneViews],
  )

  const stats = useMemo(() => {
    if (!records || recordsUnavailable) {
      return null
    }
    return computeRecordListStats(records, zoneList.length)
  }, [records, recordsUnavailable, zoneList.length])

  const zonesPending = zonesQuery.isPending && zonesQuery.data === undefined
  const isInitialLoading = zonesPending || (zoneList.length > 0 && recordsLoading && !records)

  const isFetching = zonesQuery.isFetching || recordQueries.some((query) => query.isFetching)

  const lastUpdated = useMemo(() => {
    const stamps = [zonesQuery.dataUpdatedAt, ...recordQueries.map((q) => q.dataUpdatedAt)].filter(
      (t) => t > 0,
    )
    if (stamps.length === 0) {
      return null
    }
    return new Date(Math.max(...stamps))
  }, [zonesQuery.dataUpdatedAt, recordQueries])

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.overviewRoot })
  }, [queryClient])

  const recordsLoadFailed =
    !zonesQuery.isError && !zonesPending && zoneList.length > 0 && recordsUnavailable

  return {
    zones: zonesQuery.data as ZoneSummary[] | undefined,
    records,
    stats,
    recordsUnavailable,
    recordsPartial,
    recordsLoading,
    error: zonesQuery.error,
    isError: zonesQuery.isError || recordsLoadFailed,
    isFetching,
    isInitialLoading,
    lastUpdated,
    refetch,
  }
}

export type UseRecordsPageResult = ReturnType<typeof useRecordsPage>
