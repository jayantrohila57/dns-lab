import type { ZoneSummary } from '@/lib/api/schemas'

export type ZoneKind = 'forward' | 'reverse'

export function classifyZoneKind(zoneName: string): ZoneKind {
  const normalized = zoneName.toLowerCase()
  if (normalized.includes('in-addr.arpa') || normalized.includes('ip6.arpa')) {
    return 'reverse'
  }
  return 'forward'
}

export type DualZoneMetrics = {
  forward: { zones: number; records: number }
  reverse: { zones: number; records: number }
  forwardShare: number
  reverseShare: number
}

export function computeDualZoneMetrics(zones: ZoneSummary[]): DualZoneMetrics {
  const forward = { zones: 0, records: 0 }
  const reverse = { zones: 0, records: 0 }

  for (const zone of zones) {
    const bucket = classifyZoneKind(zone.name) === 'reverse' ? reverse : forward
    bucket.zones += 1
    bucket.records += zone.record_count
  }

  const totalRecords = forward.records + reverse.records
  const forwardShare = totalRecords > 0 ? forward.records / totalRecords : 0
  const reverseShare = totalRecords > 0 ? reverse.records / totalRecords : 0

  return { forward, reverse, forwardShare, reverseShare }
}
