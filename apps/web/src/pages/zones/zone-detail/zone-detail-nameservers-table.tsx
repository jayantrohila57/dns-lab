import { Server } from 'lucide-react'
import { useMemo } from 'react'
import { DataTableContent, useDataTable } from '@/components/dashboardcn/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import type { ZoneRecord } from '@/lib/api/schemas'
import { cn } from '@/lib/utils'
import {
  createNameserverColumns,
  type ZoneDetailTableActions,
} from '@/lib/zones/zone-detail-columns'
import { zoneDetailCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import { ZoneDetailSection } from '@/pages/zones/zone-detail/zone-detail-section'
import { zoneDetailNameserverTableClassName } from '@/pages/zones/zone-detail/zone-detail-table-layout'

type ZoneDetailNameserversTableProps = {
  loading: boolean
  isRefreshing?: boolean
  nameservers: ZoneRecord[]
  tableActions: ZoneDetailTableActions
}

export function ZoneDetailNameserversTable({
  loading,
  isRefreshing,
  nameservers,
  tableActions,
}: ZoneDetailNameserversTableProps) {
  const columns = useMemo(() => createNameserverColumns(tableActions), [tableActions])

  const table = useDataTable({
    columns,
    data: nameservers,
    getRowId: (row) => `${row.name}|${row.value}|${row.type}`,
    pageSize: 50,
  })

  return (
    <ZoneDetailSection
      description={zoneDetailCardDescriptions.nameservers}
      icon={Server}
      title="Nameservers"
    >
      {loading ? (
        <div className="flex flex-col gap-2 px-4 py-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton className="h-7 w-full rounded-md" key={i} />
          ))}
        </div>
      ) : (
        <DataTableContent
          className={cn(
            zoneDetailNameserverTableClassName,
            isRefreshing && nameservers.length > 0 && 'opacity-80 transition-opacity',
          )}
          density="compact"
          emptyMessage="No NS records in this zone."
          loading={false}
          table={table}
        />
      )}
    </ZoneDetailSection>
  )
}
