import { Link } from '@tanstack/react-router'
import { Clock, Copy, Globe, Lock, MoreHorizontal, Network, Pencil, Text } from 'lucide-react'
import {
  createDataTableColumnHelper,
  type DataTableColumnDef,
} from '@/components/dashboardcn/ui/data-table'
import { IconColumnHeader } from '@/components/dashboardcn/ui/icon-column-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import { zoneRouteParam } from '@/lib/overview/zone-routing'
import type { GlobalDnsRecord } from '@/lib/records/global-dns-record'
import { ZoneDetailCellText } from '@/lib/zones/zone-detail-cell'

export type GlobalRecordsTableActions = {
  copyName: (name: string) => void
  copyValue: (value: string) => void
}

const columnHelper = createDataTableColumnHelper<GlobalDnsRecord>()

/** Stable row id across zones (record ids are only unique per zone). */
export function globalRecordRowId(record: GlobalDnsRecord): string {
  return `${record.zoneName}\0${record.id}`
}

export function createGlobalRecordsColumns(
  actions: GlobalRecordsTableActions,
): DataTableColumnDef<GlobalDnsRecord>[] {
  return [
    columnHelper.accessor('zoneName', {
      id: 'zone',
      minSize: 200,
      size: 240,
      header: () => <IconColumnHeader icon={Globe} label="Zone" />,
      cell: ({ getValue }) => {
        const zoneFqdn = getValue()
        const zone = zoneRouteParam(zoneFqdn)
        return (
          <Link
            className="text-foreground hover:text-primary flex min-w-0 max-w-full items-center gap-1.5 truncate font-mono text-xs font-medium underline-offset-2 hover:underline"
            params={{ zone }}
            title={zoneFqdn}
            to="/zones/$zone/records"
          >
            <Globe aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
            <span className="truncate">{zoneFqdn}</span>
          </Link>
        )
      },
    }),
    columnHelper.accessor('name', {
      size: 200,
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
    columnHelper.accessor('ttl', {
      size: 72,
      header: () => <IconColumnHeader icon={Clock} label="TTL" />,
      cell: ({ getValue }) => (
        <span className="text-muted-foreground tabular-nums text-xs">{getValue()}</span>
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
    columnHelper.accessor('editable', {
      id: 'access',
      size: 108,
      header: () => <IconColumnHeader icon={Lock} label="Access" />,
      cell: ({ getValue }) => (
        <Badge size="sm" variant={getValue() ? 'secondary' : 'outline'}>
          {getValue() ? 'Editable' : 'Protected'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      size: 88,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const record = row.original
        const zone = zoneRouteParam(record.zoneName)
        return (
          <div className="flex justify-end gap-0.5">
            <Button
              aria-label="Copy record name"
              onClick={() => actions.copyName(record.name)}
              size="icon-sm"
              variant="ghost"
            >
              <Copy className="size-3.5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button aria-label="Record actions" size="icon-sm" variant="ghost" />}
              >
                <MoreHorizontal className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem onClick={() => actions.copyValue(record.value)}>
                  Copy value
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={
                    <Link
                      params={{ zone }}
                      search={{ recordId: record.id }}
                      to="/zones/$zone/records"
                    />
                  }
                >
                  <Pencil className="size-3.5" />
                  Edit in zone
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    }),
  ]
}
