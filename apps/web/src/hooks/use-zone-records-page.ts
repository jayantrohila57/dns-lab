import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useZoneRecordsMutations } from '@/hooks/use-zone-records-mutations'
import { zoneRecordsQueryOptions } from '@/lib/api/queries'
import { queryKeys } from '@/lib/api/query-keys'
import { classifyZoneKind } from '@/lib/overview/zones'
import { zoneFqdnFromRouteParam } from '@/lib/zones/zone-fqdn'

export function useZoneRecordsPage(zoneParam: string | undefined) {
  const queryClient = useQueryClient()
  const fqdn = useMemo(() => (zoneParam ? zoneFqdnFromRouteParam(zoneParam) : ''), [zoneParam])

  const zoneQuery = useQuery({
    ...zoneRecordsQueryOptions(fqdn),
    placeholderData: (previous) => previous,
  })

  const view = zoneQuery.data
  const revision = view?.revision ?? null
  const kind = view ? classifyZoneKind(view.name) : null

  const mutations = useZoneRecordsMutations(fqdn)

  const lastUpdated = zoneQuery.dataUpdatedAt > 0 ? new Date(zoneQuery.dataUpdatedAt) : null
  const isInitialLoading = zoneQuery.isPending && zoneQuery.data === undefined

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.zoneRecords(fqdn) })
  }, [queryClient, fqdn])

  return {
    fqdn,
    zoneParam: zoneParam ?? '',
    view,
    revision,
    kind,
    records: view?.records ?? [],
    mutations,
    error: zoneQuery.error,
    isError: zoneQuery.isError,
    isFetching: zoneQuery.isFetching,
    isInitialLoading,
    lastUpdated,
    refetch,
  }
}

export type UseZoneRecordsPageResult = ReturnType<typeof useZoneRecordsPage>
