import { Search, Table2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  DataTableContent,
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
import { Select, SelectButton, SelectItem, SelectPopup, SelectValue } from '@/components/ui/select'
import { toastManager } from '@/components/ui/toast'
import type { GlobalDnsRecord } from '@/lib/records/global-dns-record'
import {
  createGlobalRecordsColumns,
  type GlobalRecordsTableActions,
  globalRecordRowId,
} from '@/lib/records/global-records-columns'
import {
  defaultZoneRecordFilters,
  distinctRecordTypes,
  filterZoneRecords,
  type RecordAccessFilter,
  type ZoneRecordFilterState,
} from '@/lib/records/record-filters'
import { globalRecordsCardDescriptions } from '@/lib/records/records-card-descriptions'
import { cn } from '@/lib/utils'
import type { RecordsAuthoritativeTableProps } from '@/pages/records/records-page-shell-props'
import { ZonesStatCard } from '@/pages/zones/zones-stat-card'

export type RecordsTableProps = Pick<
  RecordsAuthoritativeTableProps,
  'records' | 'loading' | 'isRefreshing' | 'error' | 'onRetry'
>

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

function filterGlobalRecords(
  records: GlobalDnsRecord[],
  filters: ZoneRecordFilterState,
): GlobalDnsRecord[] {
  const q = filters.search.trim().toLowerCase()
  if (!q) {
    return filterZoneRecords(records, filters) as GlobalDnsRecord[]
  }

  return records.filter((record) => {
    if (filters.type !== 'all' && record.type.toUpperCase() !== filters.type.toUpperCase()) {
      return false
    }
    if (filters.access === 'editable' && !record.editable) {
      return false
    }
    if (filters.access === 'protected' && record.editable) {
      return false
    }
    const haystack = `${record.zoneName} ${record.name} ${record.value}`.toLowerCase()
    return haystack.includes(q)
  })
}

export function RecordsTable({
  records,
  loading,
  isRefreshing = false,
  error,
  onRetry,
}: RecordsTableProps) {
  const [filters, setFilters] = useState<ZoneRecordFilterState>(defaultZoneRecordFilters)

  const list = records ?? []
  const types = useMemo(() => distinctRecordTypes(list), [list])
  const filtered = useMemo(() => filterGlobalRecords(list, filters), [list, filters])

  const actions = useMemo<GlobalRecordsTableActions>(
    () => ({
      copyName: (name) => {
        void navigator.clipboard.writeText(name)
        toastManager.add({ title: 'Record name copied', type: 'success' })
      },
      copyValue: (value) => {
        void navigator.clipboard.writeText(value)
        toastManager.add({ title: 'Record value copied', type: 'success' })
      },
    }),
    [],
  )

  const columns = useMemo(() => createGlobalRecordsColumns(actions), [actions])

  const table = useDataTable({
    columns,
    data: filtered,
    getRowId: globalRecordRowId,
    initialSorting: [{ desc: false, id: 'name' }],
    pageSize: 15,
  })

  const filteredCount = table.getFilteredRowModel().rows.length
  const scopedCount = filtered.length
  const total = list.length

  const CARD = {
    description: globalRecordsCardDescriptions.table,
    title: 'All DNS Records',
  } as const

  if (error) {
    return (
      <ZonesStatCard description={CARD.description} icon={Table2} title={CARD.title}>
        <div className="text-muted-foreground flex flex-col items-center gap-2 py-4 text-xs">
          <span>Could not load records from the API.</span>
          <Button onClick={() => void onRetry()} size="sm" variant="outline">
            Retry
          </Button>
        </div>
      </ZonesStatCard>
    )
  }

  if (loading && !records) {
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
      <DataTableToolbar className="m-0 grid w-full gap-2 p-0 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <InputGroup className="h-8 min-w-[10rem] flex-1 sm:max-w-xs sm:flex-none">
            <InputGroupAddon align="inline-start">
              <InputGroupText>
                <Search aria-hidden className="size-3.5" />
              </InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search records by zone, name, or value"
              disabled={loading}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search zone, name, or value…"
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
        </div>
        <div className="flex items-center justify-end">
          <DataTableViewOptions className="h-8 shrink-0" disabled={loading} table={table} />
        </div>
      </DataTableToolbar>
      <DataTableContent
        className={cn(
          '[&_table]:table-fixed [&_table]:w-full',
          '[&_th:first-child]:w-[22%] [&_td:first-child]:w-[22%]',
          '[&_th:first-child]:min-w-[10rem] [&_td:first-child]:min-w-[10rem]',
          isRefreshing && records && records.length > 0 && 'opacity-80 transition-opacity',
        )}
        density="compact"
        emptyMessage={
          filters.search || filters.type !== 'all' || filters.access !== 'all'
            ? 'No records match the current filters.'
            : 'No DNS records across zones yet.'
        }
        loading={loading && !records}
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
