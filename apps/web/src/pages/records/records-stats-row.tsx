import { Database, Lock, Unlock } from 'lucide-react'
import { formatNumber } from '@/components/dashboardcn/lib/format'
import { MetricValue } from '@/components/dashboardcn/ui/metric-value'
import { Skeleton } from '@/components/ui/skeleton'
import { recordsCardDescriptions } from '@/lib/records/records-card-descriptions'
import type { RecordsStatsRowProps } from '@/pages/records/records-page-shell-props'
import { ZonesStatCard } from '@/pages/zones/zones-stat-card'

function StatSkeleton() {
  return (
    <ZonesStatCard description="Loading" icon={Database} title="…">
      <Skeleton className="h-7 w-full rounded-md" />
    </ZonesStatCard>
  )
}

export function RecordsStatsRow({ loading, stats }: RecordsStatsRowProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <StatSkeleton />
        <StatSkeleton />
        <StatSkeleton />
      </div>
    )
  }

  if (!stats || stats.totalRecords === 0) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { title: 'Total Records', icon: Database },
          { title: 'Editable', icon: Unlock },
          { title: 'Protected', icon: Lock },
        ].map(({ title, icon }) => (
          <ZonesStatCard
            contentClassName="text-muted-foreground py-2 text-[11px]"
            description={recordsCardDescriptions.empty}
            icon={icon}
            key={title}
            title={title}
          >
            No records returned.
          </ZonesStatCard>
        ))}
      </div>
    )
  }

  const editablePct = formatNumber(stats.editable / stats.totalRecords, {
    format: 'percent',
    maximumFractionDigits: 0,
  })
  const protectedPct = formatNumber(stats.protected / stats.totalRecords, {
    format: 'percent',
    maximumFractionDigits: 0,
  })

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={recordsCardDescriptions.total}
        icon={Database}
        title="Total Records"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue
            className="text-xl font-semibold tracking-tight"
            value={stats.totalRecords}
          />
          <span className="text-muted-foreground text-[11px] tabular-nums">
            {stats.zoneCount} {stats.zoneCount === 1 ? 'zone' : 'zones'}
          </span>
        </div>
      </ZonesStatCard>

      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={recordsCardDescriptions.editable}
        icon={Unlock}
        title="Editable"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue className="text-xl font-semibold tracking-tight" value={stats.editable} />
          <span className="text-muted-foreground text-[11px] tabular-nums">{editablePct}</span>
        </div>
      </ZonesStatCard>

      <ZonesStatCard
        contentClassName="space-y-1.5 py-1"
        description={recordsCardDescriptions.protected}
        icon={Lock}
        title="Protected"
      >
        <div className="flex items-baseline justify-between gap-2">
          <MetricValue className="text-xl font-semibold tracking-tight" value={stats.protected} />
          <span className="text-muted-foreground text-[11px] tabular-nums">{protectedPct}</span>
        </div>
      </ZonesStatCard>
    </div>
  )
}
