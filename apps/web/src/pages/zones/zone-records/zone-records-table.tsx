import { Search, Table2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  DataTableContent,
  DataTablePagination,
  DataTableToolbar,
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
import { Select, SelectButton, SelectItem, SelectPopup, SelectValue } from '@/components/ui/select'
import type { ZoneRecord } from '@/lib/api/schemas'
import {
  defaultZoneRecordFilters,
  distinctRecordTypes,
  filterZoneRecords,
  type RecordAccessFilter,
  type ZoneRecordFilterState,
} from '@/lib/records/record-filters'
import {
  createZoneRecordColumns,
  type ZoneRecordTableActions,
} from '@/lib/records/record-table-columns'
import { zoneRecordsCardDescriptions } from '@/lib/records/records-card-descriptions'
import { cn } from '@/lib/utils'
import { ZonesStatCard } from '@/pages/zones/zones-stat-card'

const zoneRecordsTableClassName = cn(
  '[&_table]:table-fixed [&_table]:w-full',
  '[&_th:first-child]:min-w-[10rem] [&_td:first-child]:min-w-[10rem]',
  '[&_th:nth-child(2)]:min-w-[5.5rem] [&_td:nth-child(2)]:min-w-[5.5rem]',
  '[&_th:nth-child(4)]:min-w-[8rem] [&_td:nth-child(4)]:min-w-[8rem]',
  '[&_th:nth-child(5)]:min-w-[4.5rem] [&_td:nth-child(5)]:min-w-[4.5rem]',
  '[&_th:nth-child(6)]:min-w-[5.5rem] [&_td:nth-child(6)]:min-w-[5.5rem]',
)

type ZoneRecordsTableProps = {
  records: ZoneRecord[]
  loading: boolean
  isRefreshing?: boolean
  error: boolean
  onRetry: () => void
  actions: ZoneRecordTableActions
}

function AccessFilterControl({
  value,
  onChange,
  disabled,
}: {
  value: RecordAccessFilter
  onChange: (next: RecordAccessFilter) => void
  disabled?: boolean
}) {
  return (
    <SegmentedControl className="w-fit shrink-0" size="sm">
      {(
        [
          ['all', 'All'],
          ['editable', 'Editable'],
          ['protected', 'Protected'],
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

export function ZoneRecordsTable({
  records,
  loading,
  isRefreshing = false,
  error,
  onRetry,
  actions,
}: ZoneRecordsTableProps) {
  const [filters, setFilters] = useState<ZoneRecordFilterState>(defaultZoneRecordFilters)
  const types = useMemo(() => distinctRecordTypes(records), [records])
  const filtered = useMemo(() => filterZoneRecords(records, filters), [records, filters])

  const columns = useMemo(() => createZoneRecordColumns(actions), [actions])

  const table = useDataTable({
    columns,
    data: filtered,
    getRowId: (row) => row.id,
    initialSorting: [{ desc: false, id: 'name' }],
    pageSize: 15,
  })

  const filteredCount = table.getFilteredRowModel().rows.length
  const scopedCount = filtered.length
  const total = records.length

  if (error) {
    return (
      <ZonesStatCard description={zoneRecordsCardDescriptions.table} icon={Table2} title="Records">
        <div className="text-muted-foreground flex flex-col items-center gap-2 py-4 text-xs">
          <span>Could not load records from the API.</span>
          <Button onClick={() => void onRetry()} size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </ZonesStatCard>
    )
  }

  if (loading && records.length === 0) {
    return (
      <ZonesStatCard description={zoneRecordsCardDescriptions.table} icon={Table2} title="Records">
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
      description={zoneRecordsCardDescriptions.table}
      icon={Table2}
      title="Records"
    >
      <DataTableToolbar className="m-0 flex w-full flex-wrap items-center gap-2 p-0 sm:flex-nowrap">
        <InputGroup
          className="h-8 min-w-[10rem] flex-1 sm:max-w-xs sm:flex-none"
          data-disabled={loading || undefined}
        >
          <InputGroupAddon align="inline-start">
            <InputGroupText>
              <Search aria-hidden className="size-3.5" />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search records by name or value"
            disabled={loading}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            placeholder="Search name or value…"
            value={filters.search}
          />
        </InputGroup>
        <Select
          disabled={loading}
          onValueChange={(next) => {
            const value = next == null ? 'all' : String(next)
            setFilters((prev) => ({ ...prev, type: value }))
          }}
          value={filters.type}
        >
          <SelectButton className="h-8 w-[7.5rem] sm:w-28" size="sm">
            <SelectValue placeholder="Type" />
          </SelectButton>
          <SelectPopup>
            <SelectItem value="all">All types</SelectItem>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <AccessFilterControl
          disabled={loading}
          onChange={(access) => setFilters((prev) => ({ ...prev, access }))}
          value={filters.access}
        />
      </DataTableToolbar>
      <DataTableContent
        className={cn(
          zoneRecordsTableClassName,
          isRefreshing && records.length > 0 && 'opacity-80 transition-opacity',
        )}
        density="compact"
        emptyMessage={
          filters.search || filters.type !== 'all' || filters.access !== 'all'
            ? 'No records match the current filters.'
            : 'No records in this zone.'
        }
        loading={loading && records.length === 0}
        table={table}
      />
      <CardFooter className="text-muted-foreground m-0 flex flex-col gap-2 border-0 p-0 pt-1 text-[11px] sm:flex-row sm:items-center sm:justify-between">
        <span className="tabular-nums">
          Showing {filteredCount} of {scopedCount} filtered · {total} total
        </span>
        <DataTablePagination className="h-7 w-full sm:w-auto [&_button]:h-7" table={table} />
      </CardFooter>
    </ZonesStatCard>
  )
}
