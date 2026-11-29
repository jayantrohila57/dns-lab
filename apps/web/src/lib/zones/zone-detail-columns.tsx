import { Clock, Copy, Globe, Lock, Network, Server, Text } from 'lucide-react'
import {
  createDataTableColumnHelper,
  type DataTableColumnDef,
} from '@/components/dashboardcn/ui/data-table'
import { IconColumnHeader } from '@/components/dashboardcn/ui/icon-column-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ZoneRecord } from '@/lib/api/schemas'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import { ZoneDetailCellText } from '@/lib/zones/zone-detail-cell'

const columnHelper = createDataTableColumnHelper<ZoneRecord>()

export type ZoneDetailTableActions = {
  copyValue: (value: string, label: string) => void
}

export function createNameserverColumns(
  actions: ZoneDetailTableActions,
): DataTableColumnDef<ZoneRecord>[] {
  return [
    columnHelper.accessor('name', {
      size: 200,
      header: () => <IconColumnHeader icon={Globe} label="Hostname" />,
      cell: ({ getValue }) => (
        <ZoneDetailCellText mono title={getValue()}>
          {getValue()}
        </ZoneDetailCellText>
      ),
    }),
    columnHelper.accessor('value', {
      size: 220,
      header: () => <IconColumnHeader icon={Server} label="Target" />,
      cell: ({ getValue }) => (
        <ZoneDetailCellText mono muted title={getValue()}>
          {getValue()}
        </ZoneDetailCellText>
      ),
    }),
    columnHelper.accessor('ttl', {
      size: 72,
      header: () => <IconColumnHeader icon={Clock} label="TTL" />,
      cell: ({ getValue }) => (
        <span className="text-muted-foreground tabular-nums text-xs">{getValue()}</span>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      size: 48,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            aria-label="Copy nameserver target"
            onClick={() => actions.copyValue(row.original.value, 'Nameserver target')}
            size="icon-sm"
            variant="ghost"
          >
            <Copy className="size-3.5" />
          </Button>
        </div>
      ),
    }),
  ]
}

export function createRecordPreviewColumns(): DataTableColumnDef<ZoneRecord>[] {
  return [
    columnHelper.accessor('name', {
      size: 180,
      header: () => <IconColumnHeader icon={Globe} label="Name" />,
      cell: ({ getValue }) => (
        <ZoneDetailCellText mono title={getValue()}>
          {getValue()}
        </ZoneDetailCellText>
      ),
    }),
    columnHelper.accessor('type', {
      size: 88,
      header: () => <IconColumnHeader icon={Network} label="Type" />,
      cell: ({ getValue }) => (
        <div className="min-w-0 max-w-full">
          <Badge className="max-w-full gap-1 font-normal" size="sm" variant="outline">
            <RecordTypeIcon className="size-3 shrink-0" type={getValue()} />
            <span className="truncate">{getValue()}</span>
          </Badge>
        </div>
      ),
    }),
    columnHelper.accessor('value', {
      size: 220,
      header: () => <IconColumnHeader icon={Text} label="Value" />,
      cell: ({ getValue }) => (
        <ZoneDetailCellText mono muted title={getValue()}>
          {getValue()}
        </ZoneDetailCellText>
      ),
    }),
    columnHelper.accessor('ttl', {
      size: 64,
      header: () => <IconColumnHeader icon={Clock} label="TTL" />,
      cell: ({ getValue }) => (
        <span className="text-muted-foreground tabular-nums text-xs">{getValue()}</span>
      ),
    }),
    columnHelper.accessor('editable', {
      size: 100,
      header: () => <IconColumnHeader icon={Lock} label="Access" />,
      cell: ({ getValue }) => (
        <Badge size="sm" variant={getValue() ? 'secondary' : 'outline'}>
          {getValue() ? 'Editable' : 'Protected'}
        </Badge>
      ),
    }),
  ]
}
