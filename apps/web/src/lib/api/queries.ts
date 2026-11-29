import { queryOptions } from '@tanstack/react-query'
import { fetchApi, zoneRecordsPath } from '@/lib/api/client'
import { probeApiHealth, probeDnsHealth, probeDnsReady } from '@/lib/api/probes'
import { queryKeys } from '@/lib/api/query-keys'
import { zoneListSchema, zoneViewSchema } from '@/lib/api/schemas'

export const HEALTH_REFETCH_MS = 15_000
export const ZONES_REFETCH_MS = 60_000

export const apiHealthQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.apiHealth,
    queryFn: ({ signal }) => probeApiHealth(signal),
    refetchInterval: HEALTH_REFETCH_MS,
    retry: 1,
  })

export const dnsHealthQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.dnsHealth,
    queryFn: ({ signal }) => probeDnsHealth(signal),
    refetchInterval: HEALTH_REFETCH_MS,
    retry: false,
  })

export const dnsReadyQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.dnsReady,
    queryFn: ({ signal }) => probeDnsReady(signal),
    refetchInterval: HEALTH_REFETCH_MS,
    retry: false,
  })

export const zonesQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.zones,
    queryFn: ({ signal }) => fetchApi('/api/dns/zones', zoneListSchema, { signal }),
    refetchInterval: ZONES_REFETCH_MS,
    retry: 1,
  })

export const zoneRecordsQueryOptions = (zoneName: string) =>
  queryOptions({
    queryKey: queryKeys.zoneRecords(zoneName),
    queryFn: ({ signal }) => fetchApi(zoneRecordsPath(zoneName), zoneViewSchema, { signal }),
    enabled: zoneName.length > 0,
    refetchInterval: ZONES_REFETCH_MS,
    retry: 1,
  })
