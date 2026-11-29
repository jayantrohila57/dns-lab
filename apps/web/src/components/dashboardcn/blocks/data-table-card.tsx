'use client'

import type { RowData } from '@tanstack/react-table'
import type * as React from 'react'
import { EmbeddedBlockBody, EmbeddedBlockRoot } from '@/components/dashboardcn/lib/embedded-shell'
import {
  DataTableContent,
  type DataTableContentProps,
  DataTablePagination,
  DataTableSearch,
  DataTableSelectionBar,
  DataTableToolbar,
  DataTableViewOptions,
  type UseDataTableOptions,
  useDataTable,
} from '@/components/dashboardcn/ui/data-table'
import {
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface DataTableCardProps<TData extends RowData>
  extends Omit<React.ComponentProps<'div'>, 'title' | 'onSelect'>,
    UseDataTableOptions<TData>,
    Pick<
      DataTableContentProps<TData>,
      | 'loading'
      | 'pending'
      | 'skeletonRows'
      | 'stickyHeader'
      | 'maxHeight'
      | 'reorderable'
      | 'density'
      | 'emptyMessage'
      | 'onRowClick'
      | 'rowClassName'
      | 'rowProps'
      | 'renderRow'
    > {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Slot in the top-right corner, e.g. a date range or a menu button. */
  action?: React.ReactNode
  /** Column id to filter with the search input. Omit to hide the input. */
  searchKey?: string
  searchPlaceholder?: string
  /** Extra toolbar content, rendered after the search input. */
  toolbar?: React.ReactNode
  showViewOptions?: boolean
  showPagination?: boolean
  pageSizeOptions?: number[]
  /** Actions shown in the bar that appears while rows are selected. */
  selectionActions?: React.ReactNode
  /** Replaces the pagination row, e.g. with a "view all" link. */
  footer?: React.ReactNode
  embedded?: boolean
  /** Passed to `DataTableContent` (e.g. `table-fixed` column widths). */
  tableClassName?: string
}

/**
 * A card around a data table: title, toolbar, rows, and pagination in the
 * footer. Everything it does is `useDataTable` plus the exported parts, so
 * copy it and rearrange when the shape does not fit.
 */
function DataTableCard<TData extends RowData>({
  columns,
  data,
  pageSize = 10,
  initialSorting,
  initialColumnVisibility,
  pinnedColumns,
  enableRowSelection,
  getRowId,
  onRowSelectionChange,
  title,
  description,
  action,
  searchKey,
  searchPlaceholder = 'Filter...',
  toolbar,
  showViewOptions = true,
  showPagination = true,
  pageSizeOptions,
  selectionActions,
  footer,
  loading,
  pending,
  skeletonRows,
  stickyHeader,
  maxHeight,
  reorderable,
  density,
  emptyMessage,
  onRowClick,
  rowClassName,
  rowProps,
  renderRow,
  embedded = false,
  tableClassName,
  className,
  ...props
}: DataTableCardProps<TData>) {
  const table = useDataTable({
    columns,
    data,
    pageSize,
    initialSorting,
    initialColumnVisibility,
    pinnedColumns,
    enableRowSelection,
    getRowId,
    onRowSelectionChange,
  })

  const hasToolbar = Boolean(searchKey || toolbar)
  const selectedCount = table.getSelectedRowModel().rows.length
  const showFooter = footer !== undefined || showPagination

  const tableBody = (
    <>
      {hasToolbar ? (
        <DataTableToolbar>
          {searchKey ? (
            <DataTableSearch
              table={table}
              column={searchKey}
              placeholder={searchPlaceholder}
              disabled={loading}
            />
          ) : null}
          {toolbar}
        </DataTableToolbar>
      ) : null}
      {selectedCount > 0 ? (
        <DataTableSelectionBar table={table}>{selectionActions}</DataTableSelectionBar>
      ) : null}
      <DataTableContent
        className={tableClassName}
        table={table}
        loading={loading}
        pending={pending}
        skeletonRows={skeletonRows ?? Math.min(pageSize || 10, 10)}
        stickyHeader={stickyHeader}
        maxHeight={maxHeight}
        reorderable={reorderable}
        density={density}
        emptyMessage={emptyMessage}
        onRowClick={onRowClick}
        rowClassName={rowClassName}
        rowProps={rowProps}
        renderRow={renderRow}
      />
    </>
  )

  return (
    <EmbeddedBlockRoot
      className={cn('@container/card w-full', !embedded && 'gap-4', className)}
      embedded={embedded}
      slot="data-table-card"
      {...props}
    >
      {!embedded ? (
        <CardHeader className="@max-sm/card:[grid-template-columns:minmax(0,1fr)]!">
          <CardTitle className="text-base">{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
          {action || showViewOptions ? (
            <CardAction className="@max-sm/card:[grid-area:auto]! @max-sm/card:justify-self-start! flex items-center gap-2">
              {action}
              {showViewOptions ? (
                <DataTableViewOptions disabled={loading} reorderable={reorderable} table={table} />
              ) : null}
            </CardAction>
          ) : null}
        </CardHeader>
      ) : null}
      <EmbeddedBlockBody
        className={cn('flex flex-col', embedded ? 'gap-2' : 'gap-3')}
        embedded={embedded}
      >
        {tableBody}
      </EmbeddedBlockBody>
      {showFooter ? (
        embedded ? (
          <div className="m-0 p-0 pt-1">
            {footer ?? (
              <DataTablePagination
                className="h-7 w-full [&_button]:h-7"
                pageSizeOptions={pageSizeOptions}
                table={table}
              />
            )}
          </div>
        ) : (
          <CardFooter>
            {footer ?? (
              <DataTablePagination
                className="w-full"
                pageSizeOptions={pageSizeOptions}
                table={table}
              />
            )}
          </CardFooter>
        )
      ) : null}
    </EmbeddedBlockRoot>
  )
}

export { DataTableCard }
