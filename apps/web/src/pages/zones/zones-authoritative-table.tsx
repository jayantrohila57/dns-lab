import { useNavigate } from '@tanstack/react-router'
import { Search, Table2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  DataTableContent,
  type DataTableInstance,
  DataTablePagination,
  DataTableToolbar,
  DataTableViewOptions,
  useDataTable,
} from '@/components/dashboardcn/ui/data-table'
import { Button } from '@/components/ui/button'
import { CardFooter } from '@/components/ui/card'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control'
import { toastManager } from '@/components/ui/toast'
import type { ZoneSummary } from '@/lib/api/schemas'
import { cn } from '@/lib/utils'
import { filterZonesByKind, type ZoneKindFilter } from '@/lib/zones/zone-list-filters'
import { zonesCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import { createZonesListColumns, type ZonesListTableActions } from '@/lib/zones/zones-list-columns'
import { ZonesStatCard } from '@/pages/zones/zones-stat-card'

type ZonesAuthoritativeTableProps = {
  zones: ZoneSummary[] | undefined
  loading: boolean
  isRefreshing?: boolean
  error: boolean
  onRetry: () => void
}

function ZonesNameSearch({
  table,
  disabled,
}: {
  table: DataTableInstance<ZoneSummary>
  disabled?: boolean
}) {
  const column = table.getColumn('name')
  if (!column) {
    return null
  }
  const value = (column.getFilterValue() as string) ?? ''

  return (
    <InputGroup
      className="h-8 min-w-[10rem] flex-1 sm:max-w-xs sm:flex-none"
      data-disabled={disabled || undefined}
    >
      <InputGroupAddon align="inline-start">
        <InputGroupText>
          <Search aria-hidden className="size-3.5" />
        </InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Search zones"
        disabled={disabled}
        onChange={(event) => column.setFilterValue(event.target.value)}
        placeholder="Search zones…"
        value={value}
      />
    </InputGroup>
  )
}

function ZoneKindFilterControl({
  value,
  onChange,
  disabled,
  className,
}: {
  value: ZoneKindFilter
  onChange: (next: ZoneKindFilter) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <SegmentedControl className={cn('w-fit shrink-0', className)} size="sm">
      {(
        [
          ['all', 'All'],
          ['forward', 'Forward'],
          ['reverse', 'Reverse'],
        ] as const
      ).map(([id, label]) => (
        <SegmentedControlItem
          data-checked={value === id || undefined}
          disabled={disabled}
          key={id}
          onClick={() => onChange(id)}
          type="button"
        >
          {label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

export function ZonesAuthoritativeTable({
  zones,
  loading,
  isRefreshing = false,
  error,
  onRetry,
}: ZonesAuthoritativeTableProps) {
  const navigate = useNavigate()
  const [kindFilter, setKindFilter] = useState<ZoneKindFilter>('all')

  const kindFiltered = useMemo(
    () => filterZonesByKind(zones ?? [], kindFilter),
    [zones, kindFilter],
  )

  const actions = useMemo<ZonesListTableActions>(
    () => ({
      copyRevision: (revision) => {
        void navigator.clipboard.writeText(revision)
        toastManager.add({ title: 'Revision hash copied', type: 'success' })
      },
      copySerial: (serial) => {
        void navigator.clipboard.writeText(String(serial))
        toastManager.add({ title: 'SOA serial copied', type: 'success' })
      },
      copyZoneName: (name) => {
        void navigator.clipboard.writeText(name)
        toastManager.add({ title: 'Zone name copied', type: 'success' })
      },
      viewZoneRecords: (zoneParam) => {
        navigate({ params: { zone: zoneParam }, to: '/zones/$zone/records' })
      },
    }),
    [navigate],
  )

  const columns = useMemo(() => createZonesListColumns(actions), [actions])

  const table = useDataTable({
    columns,
    data: kindFiltered,
    getRowId: (row) => row.name,
    initialSorting: [{ desc: false, id: 'name' }],
    pageSize: 15,
  })

  const totalAuthoritative = zones?.length ?? 0
  const filteredCount = table.getFilteredRowModel().rows.length
  const scopedCount = kindFiltered.length

  const CARD = {
    description: zonesCardDescriptions.table,
    title: 'Authoritative Zones',
  } as const

  if (error) {
    return (
      <ZonesStatCard description={CARD.description} icon={Table2} title={CARD.title}>
        <div className="text-muted-foreground flex flex-col items-center gap-2 py-4 text-xs">
          <span>Could not load zones from the API.</span>
          <Button onClick={() => void onRetry()} size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </ZonesStatCard>
    )
  }

  if (loading && !zones) {
    return (
      <ZonesStatCard description={CARD.description} icon={Table2} title={CARD.title}>
        <div className="space-y-2 py-1">
          {Array.from({ length: 4 }, (_, i) => (
            <div className="bg-muted/60 h-7 w-full animate-pulse rounded-md" key={i} />
          ))}
        </div>
      </ZonesStatCard>
    )
  }

  return (
    <ZonesStatCard
      className="w-full"
      contentClassName="flex flex-col gap-3"
      description={CARD.description}
      icon={Table2}
      title={CARD.title}
    >
      <DataTableToolbar className="m-0 grid w-full gap-2 p-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <ZonesNameSearch disabled={loading} table={table} />
          <ZoneKindFilterControl disabled={loading} onChange={setKindFilter} value={kindFilter} />
        </div>
        <div className="flex items-center justify-end">
          <DataTableViewOptions className="h-8 shrink-0" disabled={loading} table={table} />
        </div>
      </DataTableToolbar>
      <DataTableContent
        className={cn(
          '[&_table]:table-fixed [&_table]:w-full',
          '[&_th:first-child]:w-[38%] [&_td:first-child]:w-[38%]',
          '[&_th:first-child]:min-w-[12rem] [&_td:first-child]:min-w-[12rem]',
          '[&_th:nth-child(3)]:min-w-[7rem] [&_td:nth-child(3)]:min-w-[7rem]',
          '[&_th:nth-child(4)]:min-w-[5.5rem] [&_td:nth-child(4)]:min-w-[5.5rem]',
          isRefreshing && zones && 'opacity-80 transition-opacity',
        )}
        density="compact"
        emptyMessage={
          kindFilter === 'all'
            ? 'No managed zones yet.'
            : `No ${kindFilter} zones match the current filter.`
        }
        loading={loading && !zones}
        table={table}
      />
      <CardFooter className="text-muted-foreground m-0 flex flex-col gap-2 border-0 p-0 pt-1 text-[11px] sm:flex-row sm:items-center sm:justify-between">
        <span className="tabular-nums">
          Showing {filteredCount} of {scopedCount} filtered · {totalAuthoritative} authoritative
        </span>
        <DataTablePagination className="h-7 w-full sm:w-auto [&_button]:h-7" table={table} />
      </CardFooter>
    </ZonesStatCard>
  )
}
