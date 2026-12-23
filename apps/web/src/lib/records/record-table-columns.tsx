import {
  Clock,
  Copy,
  Globe,
  Lock,
  MoreHorizontal,
  Network,
  Pencil,
  Shield,
  Text,
  Trash2,
} from 'lucide-react'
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { ZoneRecord } from '@/lib/api/schemas'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import { ZoneDetailCellText } from '@/lib/zones/zone-detail-cell'

const columnHelper = createDataTableColumnHelper<ZoneRecord>()

export type ZoneRecordTableActions = {
  copyName: (name: string) => void
  copyValue: (value: string) => void
  edit: (record: ZoneRecord) => void
  delete: (record: ZoneRecord) => void
  mutationsPending: boolean
}

export function createZoneRecordColumns(
  actions: ZoneRecordTableActions,
): DataTableColumnDef<ZoneRecord>[] {
  return [
    columnHelper.accessor('name', {
      minSize: 200,
      size: 260,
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
    columnHelper.accessor('class', {
      size: 64,
      header: () => <IconColumnHeader icon={Shield} label="Class" />,
      cell: ({ getValue }) => (
        <span className="text-muted-foreground text-xs tabular-nums">{getValue() || 'IN'}</span>
      ),
    }),
    columnHelper.accessor('value', {
      minSize: 160,
      size: 220,
      header: () => <IconColumnHeader icon={Text} label="Value" />,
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
      enableSorting: false,
      enableHiding: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const record = row.original
        const protectedRecord = !record.editable
        return (
          <div className="flex justify-end gap-0.5">
            <Button
              aria-label="Copy record name"
              disabled={actions.mutationsPending}
              onClick={() => actions.copyName(record.name)}
              size="icon-sm"
              variant="ghost"
            >
              <Copy className="size-3.5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    aria-label="Record actions"
                    disabled={actions.mutationsPending}
                    size="icon-sm"
                    variant="ghost"
                  />
                }
              >
                <MoreHorizontal className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem onClick={() => actions.copyValue(record.value)}>
                  Copy value
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {protectedRecord ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        render={<DropdownMenuItem aria-disabled className="opacity-60" disabled />}
                      >
                        <Lock className="size-3.5" />
                        Edit record
                      </TooltipTrigger>
                      <TooltipContent>Protected records cannot be modified</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <DropdownMenuItem onClick={() => actions.edit(record)}>
                    <Pencil className="size-3.5" />
                    Edit record
                  </DropdownMenuItem>
                )}
                {protectedRecord ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger
                        render={<DropdownMenuItem aria-disabled className="opacity-60" disabled />}
                      >
                        <Lock className="size-3.5" />
                        Delete record
                      </TooltipTrigger>
                      <TooltipContent>Protected records cannot be deleted</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => actions.delete(record)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete record
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    }),
  ]
}
