import { Hash, Layers, Network, Percent } from 'lucide-react'
import { IconColumnHeader } from '@/components/dashboardcn/ui/icon-column-header'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import type { RecordTypeBucket } from '@/lib/overview/records'
import { zoneDetailCardDescriptions } from '@/lib/zones/zones-card-descriptions'
import { ZoneDetailSection } from '@/pages/zones/zone-detail/zone-detail-section'

type ZoneDetailRecordTypesTableProps = {
  loading: boolean
  breakdown: RecordTypeBucket[]
}

export function ZoneDetailRecordTypesTable({
  loading,
  breakdown,
}: ZoneDetailRecordTypesTableProps) {
  return (
    <ZoneDetailSection
      description={zoneDetailCardDescriptions.recordTypes}
      icon={Layers}
      title="Record types"
    >
      {loading ? (
        <div className="flex flex-col gap-2 px-4 py-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton className="h-7 w-full rounded-md" key={i} />
          ))}
        </div>
      ) : breakdown.length === 0 ? (
        <p className="text-muted-foreground px-4 py-4 text-xs">No resource records in this zone.</p>
      ) : (
        <Table className="table-fixed w-full min-w-0">
          <TableHeader>
            <TableRow>
              <TableHead className="h-9">
                <IconColumnHeader icon={Network} label="Type" />
              </TableHead>
              <TableHead className="h-9">
                <IconColumnHeader icon={Hash} label="Count" />
              </TableHead>
              <TableHead className="h-9">
                <IconColumnHeader icon={Percent} label="Share" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breakdown.map((row) => (
              <TableRow key={row.type}>
                <TableCell className="text-xs">
                  <Badge className="gap-1 font-normal" size="sm" variant="outline">
                    <RecordTypeIcon className="size-3" type={row.type} />
                    {row.type}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums text-xs">{row.count.toLocaleString()}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums text-xs">
                  {row.percent.toFixed(row.percent >= 10 ? 0 : 1)}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ZoneDetailSection>
  )
}
