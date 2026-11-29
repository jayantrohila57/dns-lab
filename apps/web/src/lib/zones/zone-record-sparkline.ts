import type { ZoneSummary } from '@/lib/api/schemas'
import { classifyZoneKind, type ZoneKind } from '@/lib/overview/zones'

export function zoneRecordSparklineSeries(zones: ZoneSummary[], kind?: ZoneKind): number[] {
  const filtered = kind ? zones.filter((zone) => classifyZoneKind(zone.name) === kind) : zones
  const values = filtered
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((zone) => zone.record_count)
  return normalizeSparklineSeries(values)
}

/** Ensure at least two points so dot/step sparklines render. */
export function normalizeSparklineSeries(values: number[]): number[] {
  if (values.length === 0) {
    return [0, 0]
  }
  if (values.length === 1) {
    return [values[0], values[0]]
  }
  return values
}
