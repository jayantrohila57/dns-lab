import { useNavigate } from '@tanstack/react-router'
import { Table2 } from 'lucide-react'
import { useMemo } from 'react'
import { DataTableCard } from '@/components/dashboardcn/blocks/data-table-card'
import { OverviewBlockState } from '@/components/overview-block-state'
import { OverviewMetricCard } from '@/components/overview-metric-card'
import { toastManager } from '@/components/ui/toast'
import type { ZoneSummary } from '@/lib/api/schemas'
import {
  createManagedZonesColumns,
  type ManagedZoneTableActions,
} from '@/lib/overview/managed-zones-columns'
import { overviewCardDescriptions } from '@/lib/overview/overview-card-descriptions'

const CARD = {
  description: overviewCardDescriptions.managedTable,
  title: 'Managed Zones',
} as const

type OverviewManagedZonesTableProps = {
  zones: ZoneSummary[] | undefined
  loading: boolean
  error: boolean
}

export function OverviewManagedZonesTable({
  zones,
  loading,
  error,
}: OverviewManagedZonesTableProps) {
  const navigate = useNavigate()

  const actions = useMemo<ManagedZoneTableActions>(
    () => ({
      copyZoneName: (name) => {
        void navigator.clipboard.writeText(name)
        toastManager.add({ title: 'Zone name copied', type: 'success' })
      },
      viewZone: (zoneParam) => {
        navigate({ params: { zone: zoneParam }, to: '/zones/$zone' })
      },
      viewZoneRecords: (zoneParam) => {
        navigate({ params: { zone: zoneParam }, to: '/zones/$zone/records' })
      },
    }),
    [navigate],
  )

  const columns = useMemo(() => createManagedZonesColumns(actions), [actions])

  if (error) {
    return (
      <OverviewBlockState
        className="min-h-[22rem]"
        description={CARD.description}
        icon={Table2}
        title={CARD.title}
      >
        Could not load zones from the API.
      </OverviewBlockState>
    )
  }

  if (loading) {
    return (
      <OverviewBlockState
        className="min-h-[22rem]"
        description={CARD.description}
        icon={Table2}
        placeholder="table"
        title={CARD.title}
      />
    )
  }

  return (
    <OverviewMetricCard
      className="min-h-[22rem]"
      contentClassName="min-h-[14rem]"
      description={CARD.description}
      icon={Table2}
      title={CARD.title}
    >
      <DataTableCard
        columns={columns}
        data={zones ?? []}
        density="compact"
        embedded
        emptyMessage="No managed zones yet."
        loading={false}
        pageSize={10}
        showPagination={zones ? zones.length > 10 : false}
        showViewOptions={false}
        title=""
      />
    </OverviewMetricCard>
  )
}
