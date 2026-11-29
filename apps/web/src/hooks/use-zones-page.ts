import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { zonesQueryOptions } from '@/lib/api/queries'
import { queryKeys } from '@/lib/api/query-keys'
import type { ZoneSummary } from '@/lib/api/schemas'
import { computeZoneListStats } from '@/lib/zones/zone-list-stats'

export function useZonesPage() {
  const queryClient = useQueryClient()
  const zonesQuery = useQuery(zonesQueryOptions())

  const stats = useMemo(
    () => (zonesQuery.data ? computeZoneListStats(zonesQuery.data) : null),
    [zonesQuery.data],
  )

  const isInitialLoading = zonesQuery.isPending && zonesQuery.data === undefined
  const lastUpdated = zonesQuery.dataUpdatedAt > 0 ? new Date(zonesQuery.dataUpdatedAt) : null

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.zones })
  }, [queryClient])

  return {
    zones: zonesQuery.data as ZoneSummary[] | undefined,
    stats,
    error: zonesQuery.error,
    isError: zonesQuery.isError,
    isFetching: zonesQuery.isFetching,
    isInitialLoading,
    lastUpdated,
    refetch,
  }
}
