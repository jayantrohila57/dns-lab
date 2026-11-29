import type { ApiProbeResult, CorednsProbeResult, ProbeState } from '@/lib/overview/health'
import { probeLabel } from '@/lib/overview/health'

export function probeTickValue(state: ProbeState | undefined): number {
  return state === 'pass' ? 1 : 0
}

export function probeTickColor(state: ProbeState | undefined): string {
  if (state === 'pass') {
    return 'var(--color-emerald-500)'
  }
  if (state === 'fail') {
    return 'var(--color-red-500)'
  }
  return 'var(--muted-foreground)'
}

export function probeTickTooltip(
  label: string,
  endpoint: string,
  result: ApiProbeResult | CorednsProbeResult | undefined,
): string {
  if (!result) {
    return `${label}: ${endpoint} — no response yet`
  }
  if (result.state === 'pass') {
    return `${label}: ${probeLabel(result)} (${endpoint})`
  }
  return `${label}: ${probeLabel(result)} (${endpoint}) — ${result.message}`
}
