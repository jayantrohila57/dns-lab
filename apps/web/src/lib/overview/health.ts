import type { ApiHealth, CorednsProbe } from '@/lib/api/schemas'

export type ProbeState = 'pass' | 'fail' | 'unknown'

export type ApiProbeResult =
  | { state: 'pass'; data: ApiHealth }
  | { state: 'fail'; status: number; message: string }

export type CorednsProbeResult =
  | { state: 'pass'; data: CorednsProbe }
  | { state: 'fail'; status: number; message: string }

export type InfrastructureHealth = {
  passing: number
  total: 3
  ratio: number
  statusWord: string
  statusColor: string
  api: ApiProbeResult | undefined
  dnsHealth: CorednsProbeResult | undefined
  dnsReady: CorednsProbeResult | undefined
}

export function computeInfrastructureHealth(
  api: ApiProbeResult | undefined,
  dnsHealth: CorednsProbeResult | undefined,
  dnsReady: CorednsProbeResult | undefined,
  loading: boolean,
): InfrastructureHealth {
  if (loading || (!api && !dnsHealth && !dnsReady)) {
    return {
      passing: 0,
      total: 3,
      ratio: 0,
      statusWord: 'Unknown',
      statusColor: 'var(--muted-foreground)',
      api,
      dnsHealth,
      dnsReady,
    }
  }

  const results = [api, dnsHealth, dnsReady]
  const passing = results.filter((r) => r?.state === 'pass').length
  const ratio = passing / 3

  let statusWord = 'Degraded'
  let statusColor = 'var(--color-amber-500)'
  if (passing === 3) {
    statusWord = 'Healthy'
    statusColor = 'var(--color-emerald-500)'
  } else if (passing === 0) {
    statusWord = 'Unavailable'
    statusColor = 'var(--color-red-500)'
  } else if (passing === 1) {
    statusWord = 'Critical'
    statusColor = 'var(--color-red-500)'
  }

  return {
    passing,
    total: 3,
    ratio,
    statusWord,
    statusColor,
    api,
    dnsHealth,
    dnsReady,
  }
}

export function probeLabel(result: ApiProbeResult | CorednsProbeResult | undefined): string {
  if (!result) {
    return 'Unknown'
  }
  return result.state === 'pass' ? 'Passing' : 'Failing'
}
