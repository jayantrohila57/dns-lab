import { Activity, CircleCheck, Server, ShieldCheck } from 'lucide-react'
import { TickKpiCard } from '@/components/dashboardcn/blocks/tick-kpi-card'
import { OverviewBlockState } from '@/components/overview-block-state'
import { OverviewMetricCard } from '@/components/overview-metric-card'
import type { InfrastructureHealth } from '@/lib/overview/health'
import {
  probeTickColor,
  probeTickTooltip,
  probeTickValue,
} from '@/lib/overview/health-presentation'
import { overviewCardDescriptions } from '@/lib/overview/overview-card-descriptions'

const CARD = {
  description: overviewCardDescriptions.health,
  title: 'Infrastructure Health',
} as const

type OverviewAllocationHealthProps = {
  health: InfrastructureHealth
  loading: boolean
  errored: boolean
}

export function OverviewAllocationHealth({
  health,
  errored,
  loading,
}: OverviewAllocationHealthProps) {
  if (loading) {
    return (
      <OverviewBlockState
        description={CARD.description}
        icon={Activity}
        placeholder="tick-rows"
        title={CARD.title}
      />
    )
  }

  if (errored) {
    return (
      <OverviewBlockState description={CARD.description} icon={Activity} title={CARD.title}>
        Could not reach health endpoints. Check that the API is running.
      </OverviewBlockState>
    )
  }

  return (
    <OverviewMetricCard
      className="min-h-0 h-full flex-1"
      contentClassName="min-h-[10.5rem] flex-1"
      description={CARD.description}
      icon={Activity}
      title={CARD.title}
    >
      <TickKpiCard
        compact
        embedded
        metrics={[
          {
            color: probeTickColor(health.api?.state),
            icon: <Server />,
            label: 'API Server',
            max: 1,
            tooltip: probeTickTooltip('API Server', 'GET /health', health.api),
            value: probeTickValue(health.api?.state),
          },
          {
            color: probeTickColor(health.dnsHealth?.state),
            icon: <ShieldCheck />,
            label: 'CoreDNS health',
            max: 1,
            tooltip: probeTickTooltip('CoreDNS health', 'GET /api/dns/health', health.dnsHealth),
            value: probeTickValue(health.dnsHealth?.state),
          },
          {
            color: probeTickColor(health.dnsReady?.state),
            icon: <CircleCheck />,
            label: 'CoreDNS ready',
            max: 1,
            tooltip: probeTickTooltip('CoreDNS ready', 'GET /api/dns/ready', health.dnsReady),
            value: probeTickValue(health.dnsReady?.state),
          },
        ]}
        segments={health.total * 4}
      />
    </OverviewMetricCard>
  )
}
