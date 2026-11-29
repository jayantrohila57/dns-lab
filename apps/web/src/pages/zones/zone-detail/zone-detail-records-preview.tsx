import { ListTree } from 'lucide-react'
import { useMemo } from 'react'
import { DataTableContent, useDataTable } from '@/components/dashboardcn/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import type { ZoneRecord } from '@/lib/api/schemas'
import { cn } from '@/lib/utils'
import { createRecordPreviewColumns } from '@/lib/zones/zone-detail-columns'
import { zoneDetailCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import { ZoneDetailSection } from '@/pages/zones/zone-detail/zone-detail-section'
import { zoneDetailRecordsPreviewTableClassName } from '@/pages/zones/zone-detail/zone-detail-table-layout'

type ZoneDetailRecordsPreviewProps = {
  loading: boolean
  isRefreshing?: boolean
  previewRecords: ZoneRecord[]
  recordCount: number
  className?: string
}

export function ZoneDetailRecordsPreview({
  loading,
  isRefreshing,
  previewRecords,
  recordCount,
  className,
}: ZoneDetailRecordsPreviewProps) {
  const columns = useMemo(() => createRecordPreviewColumns(), [])

  const table = useDataTable({
    columns,
    data: previewRecords,
    getRowId: (row) => `${row.name}|${row.type}|${row.value}|${row.ttl}`,
    pageSize: 5,
  })

  const footer =
    !loading && recordCount > 5 ? (
      <p className="text-muted-foreground border-border/60 border-t px-4 py-2 text-[11px] tabular-nums">
        Showing 5 of {recordCount.toLocaleString()} records.
      </p>
    ) : null

  return (
    <ZoneDetailSection
      className={className}
      description={zoneDetailCardDescriptions.preview}
      icon={ListTree}
      title="DNS records"
    >
      {loading ? (
        <div className="flex flex-col gap-2 px-4 py-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton className="h-10 w-full rounded-md" key={i} />
          ))}
        </div>
      ) : (
        <>
          <DataTableContent
            className={cn(
              zoneDetailRecordsPreviewTableClassName,
              isRefreshing && previewRecords.length > 0 && 'opacity-80 transition-opacity',
            )}
            density="compact"
            emptyMessage="No records in this zone."
            loading={false}
            table={table}
          />
          {footer}
        </>
      )}
    </ZoneDetailSection>
  )
}
