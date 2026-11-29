import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import {
  apiHealthQueryOptions,
  dnsHealthQueryOptions,
  dnsReadyQueryOptions,
} from '@/lib/api/queries'
import { computeInfrastructureHealth } from '@/lib/overview/health'

/** Shared API + CoreDNS probe status for page chrome (deduped via React Query). */
export function useInfrastructureHealth() {
  const apiHealth = useQuery(apiHealthQueryOptions())
  const dnsHealth = useQuery(dnsHealthQueryOptions())
  const dnsReady = useQuery(dnsReadyQueryOptions())

  const healthLoading =
    (apiHealth.isPending && !apiHealth.data) ||
    (dnsHealth.isPending && !dnsHealth.data) ||
    (dnsReady.isPending && !dnsReady.data)

  const health = useMemo(
    () => computeInfrastructureHealth(apiHealth.data, dnsHealth.data, dnsReady.data, healthLoading),
    [apiHealth.data, dnsHealth.data, dnsReady.data, healthLoading],
  )

  return { health, healthLoading }
}
