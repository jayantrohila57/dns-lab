import type { ZoneSummary } from '@/lib/api/schemas'
import { classifyZoneKind, type ZoneKind } from '@/lib/overview/zones'

export type ZoneKindFilter = 'all' | ZoneKind

export function filterZonesByKind(zones: ZoneSummary[], filter: ZoneKindFilter): ZoneSummary[] {
  if (filter === 'all') {
    return zones
  }
  return zones.filter((zone) => classifyZoneKind(zone.name) === filter)
}
