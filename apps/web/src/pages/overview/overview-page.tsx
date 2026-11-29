import { Database, Globe2, Layers, Loader2, Map, RefreshCw } from 'lucide-react'
import { BarList } from '@/components/dashboardcn/ui/bar-list'
import { StageBarsCard } from '@/components/dashboardcn/blocks/stage-bars-card'
import { RingKpiCard } from '@/components/dashboardcn/blocks/ring-kpi-card'
import { OverviewBlockState } from '@/components/overview-block-state'
import { OverviewMetricCard } from '@/components/overview-metric-card'
import { PageLayout } from '@/components/page-layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useOverviewDashboard } from '@/hooks/use-overview-dashboard'
import { zoneRouteParam } from '@/lib/overview/zone-routing'
import { formatNumber } from '@/components/dashboardcn/lib/format'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import { pageMeta } from '@/lib/route-meta'
import { overviewPageAriaBusy } from '@/lib/overview/overview-page-state'
import { OverviewAllocationHealth } from '@/pages/overview/overview-allocation-health'
import { OverviewManagedZonesTable } from '@/pages/overview/overview-managed-zones-table'
import { OverviewPageBannerView } from '@/pages/overview/overview-page-banner'

function formatRefreshTime(date: Date | null): string {
  if (!date) {
    return '—'
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

export function OverviewPage() {
  const { title, description } = pageMeta.overview
  const dash = useOverviewDashboard()

  const editable = dash.editableCounts?.editable ?? 0
  const protectedCount = dash.editableCounts?.protected ?? 0
  const totalRecords =
    dash.totalRecordsDetailed ?? (dash.zones.isError ? null : dash.totalRecordsFromZones)
  const zoneCount = dash.zones.data?.length ?? 0
  const zonesReady = !dash.zones.isPending && !dash.zones.isError
  const recordsPending = dash.zones.isPending || dash.recordsLoading

  return (
    <PageLayout
      className="w-full max-w-none"
      dense
      description={description}
      title={title}
      toolbar={
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge
            className="h-7 min-w-[7.5rem] gap-1.5 px-2.5 text-xs font-normal tabular-nums"
            variant={dash.healthLoading ? 'secondary' : 'outline'}
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: dash.health.statusColor }}
            />
            {dash.healthLoading ? 'Checking…' : dash.health.statusWord}
          </Badge>
          <Separator className="hidden h-4 sm:block" orientation="vertical" />
          <Badge
            className="h-7 px-2.5 text-xs font-normal tabular-nums"
            variant="outline"
          >
            <span className="text-muted-foreground">Updated</span>
            <span className="text-foreground">{formatRefreshTime(dash.lastSuccessfulRefresh)}</span>
          </Badge>
          <Separator className="hidden h-4 sm:block" orientation="vertical" />
          <Button
            className="h-7 gap-1.5 px-2.5 text-xs"
            disabled={dash.isRefreshing}
            onClick={() => void dash.refetchAll()}
            size="sm"
            variant="outline"
          >
            {dash.isRefreshing ? (
              <Loader2 aria-hidden className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw aria-hidden className="size-3.5" />
            )}
            Refresh
          </Button>
        </div>
      }
    >
      <OverviewPageBannerView banner={dash.pageBanner} />
      <div
        aria-busy={overviewPageAriaBusy({
          healthLoading: dash.healthLoading,
          recordsLoading: dash.recordsLoading,
          zonesPending: dash.zones.isPending,
        })}
        className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-12 xl:items-stretch"
      >
        <div className="flex min-h-[18rem] min-w-0 flex-col xl:col-span-4">
          <OverviewAllocationHealth
            errored={dash.healthErrored}
            health={dash.health}
            loading={dash.healthLoading}
          />
        </div>

        <div className="flex min-h-[18rem] min-w-0 flex-col xl:col-span-4">
          {dash.recordsUnavailable ? (
            <OverviewBlockState
              description="Editable vs protected record counts from zone record APIs."
              icon={Database}
              title="DNS Records"
            >
              Record details are unavailable.
            </OverviewBlockState>
          ) : recordsPending ? (
            <OverviewBlockState
              description="Editable vs protected record counts from zone record APIs."
              icon={Database}
              placeholder="ring"
              title="DNS Records"
            />
          ) : zonesReady && zoneCount === 0 ? (
            <OverviewBlockState
              description="Editable vs protected record counts from zone record APIs."
              icon={Database}
              title="DNS Records"
            >
              No zones configured — add a zone to see record breakdowns.
            </OverviewBlockState>
          ) : (
            <OverviewMetricCard
              className="min-h-0 h-full flex-1"
              contentClassName="min-h-[10.5rem] flex-1"
              description="Editable vs protected record counts from loaded zones."
              footer={
                dash.recordsPartial
                  ? 'Partial record data — counts reflect loaded zones only.'
                  : undefined
              }
              icon={Database}
              title="DNS Records"
            >
              <RingKpiCard
                centerSummary={{
                  format: 'number',
                  label: 'Total records',
                  value: totalRecords ?? 0,
                }}
                compact
                embedded
                metrics={[
                  {
                    color: 'var(--color-blue-500)',
                    format: 'number',
                    label: 'Editable',
                    progress:
                      totalRecords && totalRecords > 0 ? (editable / totalRecords) * 100 : 0,
                    value: editable,
                  },
                  {
                    color: 'var(--color-amber-500)',
                    format: 'number',
                    label: 'Protected',
                    progress:
                      totalRecords && totalRecords > 0
                        ? (protectedCount / totalRecords) * 100
                        : 0,
                    value: protectedCount,
                  },
                ]}
              />
            </OverviewMetricCard>
          )}
        </div>

        <div className="flex min-h-[18rem] min-w-0 flex-col md:col-span-2 xl:col-span-4">
          {dash.zones.isError ? (
            <OverviewBlockState
              description="Forward vs reverse zones and record share by zone type."
              icon={Globe2}
              title="Managed Zones"
            >
              Could not load zones.
            </OverviewBlockState>
          ) : dash.zones.isPending ? (
            <OverviewBlockState
              description="Forward vs reverse zones and record share by zone type."
              icon={Globe2}
              placeholder="stage-stack"
              title="Managed Zones"
            />
          ) : zonesReady && zoneCount === 0 ? (
            <OverviewBlockState
              description="Forward vs reverse zones and record share by zone type."
              icon={Globe2}
              title="Managed Zones"
            >
              No zones configured.
            </OverviewBlockState>
          ) : dash.dualZones ? (
            <OverviewMetricCard
              className="min-h-0 h-full flex-1"
              contentClassName="min-h-[10.5rem] flex-1"
              description="Forward vs reverse zones and record share by zone type."
              icon={Globe2}
              title="Managed Zones"
            >
              <StageBarsCard
                compact
                embedded
                format="number"
                meter="ticks"
                segments={20}
                showHeadline={false}
                showIcons
                showTiles={false}
                stages={[
                  {
                    barFill: dash.dualZones.forwardShare,
                    color: 'var(--chart-1)',
                    icon: <ZoneKindIcon className="size-3.5" kind="forward" />,
                    name: 'Forward',
                    portion: dash.dualZones.forwardShare,
                    subLabel: `${formatNumber(dash.dualZones.forward.records)} records`,
                    value: dash.dualZones.forward.zones,
                  },
                  {
                    barFill: dash.dualZones.reverseShare,
                    color: 'var(--chart-2)',
                    icon: <ZoneKindIcon className="size-3.5" kind="reverse" />,
                    name: 'Reverse',
                    portion: dash.dualZones.reverseShare,
                    subLabel: `${formatNumber(dash.dualZones.reverse.records)} records`,
                    value: dash.dualZones.reverse.zones,
                  },
                ]}
                title=""
              />
            </OverviewMetricCard>
          ) : (
            <OverviewBlockState
              description="Forward vs reverse zones and record share by zone type."
              icon={Globe2}
              title="Managed Zones"
            >
              Zone metrics are unavailable.
            </OverviewBlockState>
          )}
        </div>

        <div className="flex min-h-[18rem] min-w-0 flex-col xl:col-span-7">
          {dash.recordsUnavailable ? (
            <OverviewBlockState
              description="Relative share of each DNS record type vs the most common type."
              icon={Layers}
              title="Record Type Distribution"
            >
              Unable to load records for aggregation.
            </OverviewBlockState>
          ) : recordsPending ? (
            <OverviewBlockState
              description="Relative share of each DNS record type vs the most common type."
              icon={Layers}
              placeholder="stage-rows"
              title="Record Type Distribution"
            />
          ) : zonesReady && zoneCount === 0 ? (
            <OverviewBlockState
              description="Relative share of each DNS record type vs the most common type."
              icon={Layers}
              title="Record Type Distribution"
            >
              No zones configured.
            </OverviewBlockState>
          ) : dash.recordTypeBreakdown.length === 0 ? (
            <OverviewBlockState
              description="Relative share of each DNS record type vs the most common type."
              icon={Layers}
              title="Record Type Distribution"
            >
              No DNS records in loaded zones.
            </OverviewBlockState>
          ) : (
            <OverviewMetricCard
              className="min-h-0 h-full flex-1"
              contentClassName="min-h-[11rem] justify-start pt-0"
              description="Relative share of each DNS record type vs the most common type."
              footer={
                dash.recordsPartial
                  ? 'Partial record data — distribution reflects loaded zones only.'
                  : undefined
              }
              icon={Layers}
              title="Record Type Distribution"
            >
              <StageBarsCard
                barScale="max"
                compact
                embedded
                embeddedLayout="rows"
                format="number"
                meter="ticks"
                segments={20}
                showHeadline={false}
                showIcons
                showTiles={false}
                stages={dash.recordTypeBreakdown.map((row) => ({
                  color: row.color,
                  icon: <RecordTypeIcon className="size-3.5" type={row.type} />,
                  name: row.type,
                  value: row.count,
                }))}
                title=""
              />
            </OverviewMetricCard>
          )}
        </div>

        <div className="flex min-h-[18rem] min-w-0 flex-col xl:col-span-5">
          {dash.zones.isError ? (
            <OverviewBlockState
              description="Relative record volume per authoritative zone."
              icon={Map}
              title="Records by Zone"
            >
              Zone list unavailable.
            </OverviewBlockState>
          ) : dash.zones.isPending ? (
            <OverviewBlockState
              description="Relative record volume per authoritative zone."
              icon={Map}
              placeholder="bar-list"
              title="Records by Zone"
            />
          ) : zoneCount === 0 ? (
            <OverviewBlockState
              description="Relative record volume per authoritative zone."
              icon={Map}
              title="Records by Zone"
            >
              No zones configured.
            </OverviewBlockState>
          ) : (
            <OverviewMetricCard
              className="min-h-0 h-full flex-1"
              contentClassName="min-h-[11rem] items-start justify-start pt-0"
              description="Relative record volume per authoritative zone."
              icon={Map}
              title="Records by Zone"
            >
              {dash.zoneBars.every((row) => row.value === 0) ? (
                <p className="text-muted-foreground flex min-h-[11rem] items-center text-xs">
                  All zones report zero records.
                </p>
              ) : (
                <BarList
                  className="w-full"
                  color="var(--color-blue-500)"
                  compact
                  data={dash.zoneBars.map((row) => ({
                    href: `/zones/${zoneRouteParam(row.name)}`,
                    name: row.name,
                    value: row.value,
                  }))}
                  showPercentage
                  sortOrder="none"
                />
              )}
            </OverviewMetricCard>
          )}
        </div>

        <div className="flex min-h-[22rem] min-w-0 flex-col xl:col-span-12">
          <OverviewManagedZonesTable
            error={dash.zones.isError}
            loading={dash.zones.isPending}
            zones={dash.zones.data}
          />
        </div>
      </div>
    </PageLayout>
  )
}