import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Database,
  Globe,
  Hash,
  type LucideIcon,
  MoreHorizontal,
  Network,
} from 'lucide-react'
import { formatNumber } from '@/components/dashboardcn/lib/format'
import {
  createDataTableColumnHelper,
  type DataTableColumnDef,
} from '@/components/dashboardcn/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { ZoneSummary } from '@/lib/api/schemas'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import { zoneRouteParam } from '@/lib/overview/zone-routing'
import { classifyZoneKind } from '@/lib/overview/zones'
import { cn } from '@/lib/utils'

export type ZonesListTableActions = {
  viewZone: (zoneParam: string) => void
  viewZoneRecords: (zoneParam: string) => void
  copyZoneName: (name: string) => void
  copySerial: (serial: number) => void
  copyRevision: (revision: string) => void
}

const columnHelper = createDataTableColumnHelper<ZoneSummary>()

type SortableColumn = {
  getIsSorted: () => false | 'asc' | 'desc'
  toggleSorting: (desc?: boolean) => void
}

function SortableIconHeader({
  column,
  icon: Icon,
  label,
  align = 'left',
}: {
  column: SortableColumn
  icon: LucideIcon
  label: string
  align?: 'left' | 'right'
}) {
  const sorted = column.getIsSorted()
  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown

  return (
    <div className={cn('flex', align === 'right' && 'justify-end')}>
      <Button
        className="text-muted-foreground data-[sorted=true]:text-foreground -ms-1 h-7 gap-1 px-1.5 text-xs font-medium"
        data-sorted={sorted !== false}
        onClick={() => column.toggleSorting(sorted === 'asc')}
        size="sm"
        variant="ghost"
      >
        <Icon aria-hidden className="size-3.5 shrink-0 opacity-80" />
        <span>{label}</span>
        <SortIcon className="size-3.5 opacity-70" />
      </Button>
    </div>
  )
}

export function createZonesListColumns(
  actions: ZonesListTableActions,
): DataTableColumnDef<ZoneSummary>[] {
  return [
    columnHelper.accessor('name', {
      minSize: 280,
      size: 380,
      header: ({ column }) => (
        <SortableIconHeader column={column as SortableColumn} icon={Globe} label="Zone" />
      ),
      cell: ({ getValue }) => {
        const name = getValue()
        const zone = zoneRouteParam(name)
        return (
          <Link
            className="text-foreground hover:text-primary flex min-w-0 max-w-full items-center gap-1.5 truncate font-mono text-xs font-medium underline-offset-2 hover:underline"
            params={{ zone }}
            title={name}
            to="/zones/$zone"
          >
            <Globe aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
            <span className="truncate">{name}</span>
          </Link>
        )
      },
    }),
    columnHelper.accessor((row) => classifyZoneKind(row.name), {
      id: 'type',
      size: 108,
      header: ({ column }) => (
        <SortableIconHeader column={column as SortableColumn} icon={Network} label="Type" />
      ),
      cell: ({ getValue }) => {
        const kind = getValue()
        return (
          <Badge className="gap-1 font-normal" size="sm" variant="outline">
            <ZoneKindIcon className="size-3" kind={kind} />
            {kind === 'reverse' ? 'Reverse' : 'Forward'}
          </Badge>
        )
      },
      sortFn: 'text',
    }),
    columnHelper.accessor('serial', {
      size: 100,
      header: ({ column }) => (
        <SortableIconHeader column={column as SortableColumn} icon={Hash} label="SOA serial" />
      ),
      cell: ({ getValue }) => (
        <span className="text-muted-foreground tabular-nums text-xs">
          {formatNumber(getValue(), { format: 'number', maximumFractionDigits: 0 })}
        </span>
      ),
    }),
    columnHelper.accessor('record_count', {
      size: 72,
      header: ({ column }) => (
        <SortableIconHeader
          align="right"
          column={column as SortableColumn}
          icon={Database}
          label="Records"
        />
      ),
      cell: ({ getValue }) => (
        <div className="text-end">
          <span className="text-foreground tabular-nums text-xs font-semibold">
            {formatNumber(getValue(), { format: 'number', maximumFractionDigits: 0 })}
          </span>
        </div>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      size: 48,
      enableSorting: false,
      enableHiding: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const zone = zoneRouteParam(row.original.name)
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  aria-label={`Actions for ${row.original.name}`}
                  size="icon-sm"
                  variant="ghost"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => actions.viewZone(zone)}>
                  View zone details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.viewZoneRecords(zone)}>
                  Manage DNS records
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => actions.copyZoneName(row.original.name)}>
                  Copy zone name
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.copySerial(row.original.serial)}>
                  Copy SOA serial
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.copyRevision(row.original.revision)}>
                  Copy revision hash
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    }),
  ]
}
