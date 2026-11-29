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
import { cn } from '@/lib/utils'

const managedZonesTableClassName = cn(
  '[&_table]:table-fixed [&_table]:w-full',
  '[&_th:first-child]:w-[38%] [&_td:first-child]:w-[38%]',
  '[&_th:first-child]:min-w-[12rem] [&_td:first-child]:min-w-[12rem]',
  '[&_th:nth-child(3)]:min-w-[7rem] [&_td:nth-child(3)]:min-w-[7rem]',
  '[&_th:nth-child(4)]:min-w-[5.5rem] [&_td:nth-child(4)]:min-w-[5.5rem]',
)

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
  const actions = useMemo<ManagedZoneTableActions>(
    () => ({
      copyZoneName: (name) => {
        void navigator.clipboard.writeText(name)
        toastManager.add({ title: 'Zone name copied', type: 'success' })
      },
    }),
    [],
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
      contentClassName="min-h-[14rem] flex flex-col gap-3"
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
        tableClassName={managedZonesTableClassName}
        title=""
      />
    </OverviewMetricCard>
  )
}
