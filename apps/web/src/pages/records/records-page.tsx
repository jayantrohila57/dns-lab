import { AlertCircle } from 'lucide-react'
import { PageLayout } from '@/components/page-layout'
import { PageRefreshButton } from '@/components/page-refresh-button'
import { RefreshTimeBadge } from '@/components/refresh-time-badge'
import { Button } from '@/components/ui/button'
import { useRecordsPage } from '@/hooks/use-records-page'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { pageMeta } from '@/lib/route-meta'
import { RecordsStatsRow } from '@/pages/records/records-stats-row'
import { RecordsTable } from '@/pages/records/records-table'

export type {
  GlobalDnsRecord,
  RecordsAuthoritativeTableProps,
  RecordsStatsRowProps,
} from '@/pages/records/records-page-shell-props'

export function RecordsPage() {
  const meta = pageMeta.records
  const page = useRecordsPage()

  return (
    <PageLayout
      {...appPageLayoutProps}
      description={meta.description}
      title={meta.title}
      actions={<PageRefreshButton loading={page.isFetching} onRefresh={page.refetch} />}
      details={<RefreshTimeBadge updatedAt={page.lastUpdated} />}
    >
      {page.isError && !page.zones && !page.records ? (
        <div className="border-destructive/30 bg-destructive/5 text-destructive mb-3 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-2">
            <p>Failed to load DNS records. Ensure the API is running and reachable.</p>
            <Button
              className="w-fit"
              onClick={() => void page.refetch()}
              size="sm"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <RecordsStatsRow
          loading={page.isInitialLoading}
          records={page.records}
          stats={page.stats}
        />
        <RecordsTable
          error={page.isError}
          isRefreshing={page.isFetching && !page.isInitialLoading}
          loading={page.isInitialLoading}
          onRetry={page.refetch}
          records={page.records}
        />
      </div>
    </PageLayout>
  )
}
