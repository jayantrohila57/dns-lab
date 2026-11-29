import { cn } from '@/lib/utils'

/** Contain long DNS names/RDATA inside zone detail data tables. */
export const zoneDetailDataTableClassName = cn(
  'min-w-0 max-w-full border-0 shadow-none',
  '[&>[data-slot=table-container]]:overflow-x-auto',
  '[&_table]:table-fixed [&_table]:w-full [&_table]:min-w-0',
  '[&_[data-slot=table-head]]:max-w-0 [&_[data-slot=table-head]]:overflow-hidden',
  '[&_[data-slot=table-cell]]:max-w-0 [&_[data-slot=table-cell]]:overflow-hidden',
)

export const zoneDetailNameserverTableClassName = cn(
  zoneDetailDataTableClassName,
  '[&_th:nth-child(1)]:w-[32%] [&_td:nth-child(1)]:w-[32%]',
  '[&_th:nth-child(2)]:w-[44%] [&_td:nth-child(2)]:w-[44%]',
  '[&_th:nth-child(3)]:w-[12%] [&_td:nth-child(3)]:w-[12%]',
  '[&_th:nth-child(4)]:w-[3.5rem] [&_td:nth-child(4)]:w-[3.5rem]',
)

export const zoneDetailRecordsTableClassName = cn(
  zoneDetailDataTableClassName,
  '[&_th:nth-child(1)]:w-[26%] [&_td:nth-child(1)]:w-[26%]',
  '[&_th:nth-child(2)]:w-[14%] [&_td:nth-child(2)]:w-[14%]',
  '[&_th:nth-child(3)]:w-[34%] [&_td:nth-child(3)]:w-[34%]',
  '[&_th:nth-child(4)]:w-[10%] [&_td:nth-child(4)]:w-[10%]',
  '[&_th:nth-child(5)]:w-[16%] [&_td:nth-child(5)]:w-[16%]',
)

/** DNS records preview — uniform row height (overrides compact density). */
export const zoneDetailRecordsPreviewTableClassName = cn(
  zoneDetailRecordsTableClassName,
  '[&_[data-slot=table-head]]:h-10 [&_[data-slot=table-head]]:min-h-10',
  '[&_tbody_[data-slot=table-row]]:h-10 [&_tbody_[data-slot=table-row]]:min-h-10',
  '[&_[data-slot=table-cell]]:py-2.5',
)
