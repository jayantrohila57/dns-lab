import type { ZoneSummary } from '@/lib/api/schemas'
import { computeDualZoneMetrics, type DualZoneMetrics } from '@/lib/overview/zones'

export type ZoneListStats = {
  dual: DualZoneMetrics
  totalZones: number
  forwardZoneShare: number
  reverseZoneShare: number
}

export function computeZoneListStats(zones: ZoneSummary[]): ZoneListStats {
  const dual = computeDualZoneMetrics(zones)
  const totalZones = zones.length
  const forwardZoneShare = totalZones > 0 ? dual.forward.zones / totalZones : 0
  const reverseZoneShare = totalZones > 0 ? dual.reverse.zones / totalZones : 0
  return { dual, forwardZoneShare, reverseZoneShare, totalZones }
}
