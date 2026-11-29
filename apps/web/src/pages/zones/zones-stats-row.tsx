import { Globe2, Network } from 'lucide-react'
import { formatNumber } from '@/components/dashboardcn/lib/format'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { SegmentedMeter } from '@/components/dashboardcn/ui/segmented-meter'
import { Sparkline } from '@/components/dashboardcn/ui/sparkline'
import { Skeleton } from '@/components/ui/skeleton'
import type { ZoneSummary } from '@/lib/api/schemas'
import type { ZoneListStats } from '@/lib/zones/zone-list-stats'
import { zoneRecordSparklineSeries } from '@/lib/zones/zone-record-sparkline'
import { zonesCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import { ZonesStatCard } from '@/pages/zones/zones-stat-card'

type ZonesStatsRowProps = {
  loading: boolean
  stats: ZoneListStats | null
  zones?: ZoneSummary[]
}

function StatSkeleton() {
  return (
    <ZonesStatCard description="Loading" icon={Globe2} title="…">
      <Skeleton className="h-7 w-full rounded-md" />
    </ZonesStatCard>
  )
}

export function ZonesStatsRow({ loading, stats, zones = [] }: ZonesStatsRowProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
      </div>
    )
  }

  if (!stats || stats.totalZones === 0) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { title: 'Total Zones', icon: Globe2 },
          { title: 'Forward Zones', icon: Network },
          { title: 'Reverse Zones', icon: Network },
        ].map(({ title, icon }) => (
          <ZonesStatCard
            contentClassName="text-muted-foreground py-2 text-[11px]"
            description={zonesCardDescriptions.empty}
            icon={icon}
            key={title}
            title={title}
          >
            No zones returned.
          </ZonesStatCard>
        ))}
      </div>
    )
  }

  const { dual, totalZones } = stats
  const forwardRecordPct = formatNumber(dual.forwardShare, {
    format: 'percent',
    maximumFractionDigits: 0,
  })
  const reverseRecordPct = formatNumber(dual.reverseShare, {
    format: 'percent',
    maximumFractionDigits: 0,
  })

  const forwardSeries = zoneRecordSparklineSeries(zones, 'forward')
  const reverseSeries = zoneRecordSparklineSeries(zones, 'reverse')

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={zonesCardDescriptions.total}
        icon={Globe2}
        title="Total Zones"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue className="text-xl font-semibold tracking-tight" value={totalZones} />
          <div className="text-muted-foreground flex gap-2 text-[11px] tabular-nums">
            <span>Fwd {dual.forward.zones}</span>
            <span>Rev {dual.reverse.zones}</span>
          </div>
        </div>
        <SegmentedMeter
          highlightActive={false}
          showLabels
          showMarker={dual.forward.zones > 0 && dual.reverse.zones > 0}
          showTicks={false}
          value={dual.forward.zones}
          zones={[
            {
              color: 'var(--chart-1)',
              from: 0,
              label: `Forward (${dual.forward.zones})`,
              to: dual.forward.zones,
            },
            {
              color: 'var(--chart-2)',
              from: dual.forward.zones,
              label: `Reverse (${dual.reverse.zones})`,
              to: totalZones,
            },
          ]}
        />
      </ZonesStatCard>

      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={zonesCardDescriptions.forward}
        icon={Network}
        title="Forward Zones"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue
            className="text-xl font-semibold tracking-tight"
            value={dual.forward.zones}
          />
          <span className="text-muted-foreground text-[11px] tabular-nums">
            {formatNumber(dual.forward.records)} rec · {forwardRecordPct}
          </span>
        </div>
        <Sparkline color="var(--chart-1)" data={forwardSeries} variant="steps" />
      </ZonesStatCard>

      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={zonesCardDescriptions.reverse}
        icon={Network}
        title="Reverse Zones"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue
            className="text-xl font-semibold tracking-tight"
            value={dual.reverse.zones}
          />
          <span className="text-muted-foreground text-[11px] tabular-nums">
            {formatNumber(dual.reverse.records)} rec · {reverseRecordPct}
          </span>
        </div>
        <Sparkline color="var(--chart-2)" data={reverseSeries} variant="steps" />
      </ZonesStatCard>
    </div>
  )
}
