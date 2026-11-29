import { Link } from '@tanstack/react-router'
import { Database, Globe, Hash, MoreHorizontal, Network } from 'lucide-react'
import { formatNumber } from '@/components/dashboardcn/lib/format'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { ZoneSummary } from '@/lib/api/schemas'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import { zoneRouteParam } from '@/lib/overview/zone-routing'
import { classifyZoneKind } from '@/lib/overview/zones'

/** Row actions the table needs; pages wire routing and side effects (DIP). */
export type ManagedZoneTableActions = {
  copyZoneName: (name: string) => void
}

const columnHelper = createDataTableColumnHelper<ZoneSummary>()

export function createManagedZonesColumns(
  actions: ManagedZoneTableActions,
): DataTableColumnDef<ZoneSummary>[] {
  return [
    columnHelper.accessor('name', {
      minSize: 280,
      size: 380,
      header: () => <IconColumnHeader icon={Globe} label="Zone" />,
      cell: ({ getValue }) => {
        const name = getValue()
        const zone = zoneRouteParam(name)
        return (
          <Link
            className="text-foreground hover:text-primary block min-w-0 max-w-full truncate font-mono text-xs font-medium underline-offset-2 hover:underline"
            params={{ zone }}
            title={name}
            to="/zones/$zone"
          >
            {name}
          </Link>
        )
      },
    }),
    columnHelper.display({
      id: 'type',
      size: 108,
      header: () => <IconColumnHeader icon={Network} label="Type" />,
      cell: ({ row }) => {
        const kind = classifyZoneKind(row.original.name)
        return (
          <Badge className="gap-1 font-normal" size="sm" variant="outline">
            <ZoneKindIcon className="size-3" kind={kind} />
            {kind === 'reverse' ? 'Reverse' : 'Forward'}
          </Badge>
        )
      },
    }),
    columnHelper.accessor('serial', {
      minSize: 112,
      size: 120,
      header: () => <IconColumnHeader icon={Hash} label="SOA serial" />,
      cell: ({ getValue }) => (
        <span className="text-muted-foreground tabular-nums text-xs">
          {formatNumber(getValue(), { format: 'number', maximumFractionDigits: 0 })}
        </span>
      ),
    }),
    columnHelper.accessor('record_count', {
      minSize: 88,
      size: 96,
      header: () => <IconColumnHeader icon={Database} label="Records" />,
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
                <DropdownMenuItem onClick={() => actions.copyZoneName(row.original.name)}>
                  Copy zone name
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    }),
  ]
}
