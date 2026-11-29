import { AlignLeft, Tag } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconColumnHeader } from '@/components/dashboardcn/ui/icon-column-header'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export type ZoneDetailKvRow = {
  id: string
  label: ReactNode
  value: ReactNode
}

type ZoneDetailKvTableProps = {
  rows: ZoneDetailKvRow[]
  loading?: boolean
  skeletonRows?: number
}

export function ZoneDetailKvTable({ rows, loading, skeletonRows = 6 }: ZoneDetailKvTableProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2 px-4 py-3">
        {Array.from({ length: skeletonRows }, (_, i) => (
          <Skeleton className="h-7 w-full rounded-md" key={i} />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <p className="text-muted-foreground px-4 py-4 text-xs">No details available.</p>
  }

  return (
    <Table className="table-fixed w-full min-w-0">
      <TableHeader>
        <TableRow>
          <TableHead className="h-9 w-[38%] max-w-[14rem]">
            <IconColumnHeader icon={Tag} label="Field" />
          </TableHead>
          <TableHead className="h-9">
            <IconColumnHeader icon={AlignLeft} label="Value" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="text-muted-foreground w-[38%] max-w-[14rem] overflow-hidden text-xs font-normal align-top whitespace-normal">
              <div className="min-w-0 break-words">{row.label}</div>
            </TableCell>
            <TableCell className="text-foreground max-w-0 overflow-hidden text-xs align-top whitespace-normal">
              <div className="min-w-0 break-all">{row.value}</div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
