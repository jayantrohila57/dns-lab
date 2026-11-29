import { Link, useParams } from '@tanstack/react-router'
import { AlertCircle, FileEdit } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { PageLayout } from '@/components/page-layout'
import { PageRefreshButton } from '@/components/page-refresh-button'
import { RefreshTimeBadge } from '@/components/refresh-time-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toastManager } from '@/components/ui/toast'
import { useZoneDetailPage } from '@/hooks/use-zone-detail-page'
import { isApiError } from '@/lib/api/errors'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import { ZoneKindIcon } from '@/lib/overview/zone-kind-icon'
import { pageMeta } from '@/lib/route-meta'
import { zoneScopedPageTitle } from '@/lib/zones/page-title'
import type { ZoneDetailTableActions } from '@/lib/zones/zone-detail-columns'
import { zoneParamFromFqdn } from '@/lib/zones/zone-fqdn'
import { ZoneDetailTabbedSections } from '@/pages/zones/zone-detail/zone-detail-tabbed-sections'

async function copyTextWithToast(text: string, successTitle: string) {
  try {
    await navigator.clipboard.writeText(text)
    toastManager.add({ title: successTitle, type: 'success' })
  } catch {
    toastManager.add({ title: 'Could not copy to clipboard', type: 'error' })
  }
}

export function ZoneDetailPage() {
  const { zone } = useParams({ strict: false })
  const page = useZoneDetailPage(zone)

  const displayTitle = zoneScopedPageTitle(
    pageMeta.zoneDetail.title,
    page.metadata?.fqdn ?? (page.zoneParam || '…'),
  )

  const kindDescription = useMemo(() => {
    if (!page.metadata) {
      return 'Zone metadata, SOA settings, and record listings.'
    }
    const kind = page.metadata.kind === 'reverse' ? 'Reverse' : 'Forward'
    return `${kind} zone — summary tables and record listings from the API.`
  }, [page.metadata])

  const tableActions = useMemo<ZoneDetailTableActions>(
    () => ({
      copyValue: (value, label) => {
        void copyTextWithToast(value, `${label} copied`)
      },
    }),
    [],
  )

  const onCopyRevision = useCallback(() => {
    if (page.metadata?.revision) {
      void copyTextWithToast(page.metadata.revision, 'Revision hash copied')
    }
  }, [page.metadata?.revision])

  const notFound =
    page.isError && isApiError(page.error) && page.error.status === 404 && page.view === undefined
  const loadFailed = page.isError && !notFound && page.view === undefined
  const soaMalformed = Boolean(page.metadata?.soaRecord && !page.metadata.soa)

  const zoneParam = page.zoneParam || (page.metadata ? zoneParamFromFqdn(page.metadata.fqdn) : '')

  return (
    <PageLayout
      {...appPageLayoutProps}
      description={kindDescription}
      title={displayTitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <PageRefreshButton loading={page.isFetching} onRefresh={() => void page.refetch()} />
          <Button
            className="h-8"
            disabled={!zoneParam || notFound}
            render={<Link params={{ zone: zoneParam }} to="/zones/$zone/records" />}
            size="sm"
          >
            <FileEdit aria-hidden className="size-3.5" />
            Manage Records
          </Button>
        </div>
      }
      details={
        <div className="flex flex-wrap items-center gap-2">
          {page.metadata ? (
            <Badge className="gap-1 font-normal" size="sm" variant="outline">
              <ZoneKindIcon className="size-3" kind={page.metadata.kind} />
              {page.metadata.kind === 'reverse' ? 'Reverse' : 'Forward'}
            </Badge>
          ) : null}
          <RefreshTimeBadge updatedAt={page.lastUpdated} />
        </div>
      }
    >
      {notFound ? (
        <div className="border-border/60 bg-muted/30 mb-3 flex flex-col items-start gap-2 rounded-xl border px-4 py-6 text-sm">
          <p className="font-medium">Zone not found</p>
          <p className="text-muted-foreground text-xs">
            No authoritative zone matches <span className="font-mono">{page.fqdn || '…'}</span>.
          </p>
          <Button render={<Link to="/zones" />} size="sm" variant="outline">
            Back to DNS Zones
          </Button>
        </div>
      ) : null}

      {loadFailed ? (
        <div className="border-destructive/30 bg-destructive/5 text-destructive mb-3 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-2">
            <p>
              Failed to load zone details. Ensure the API is running and the zone name is valid.
            </p>
            <Button onClick={() => void page.refetch()} size="sm" variant="outline">
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {!notFound && !loadFailed ? (
        <ZoneDetailTabbedSections
          addressMix={page.addressMix}
          isRefreshing={page.isFetching && !page.isInitialLoading}
          loading={page.isInitialLoading}
          metadata={page.metadata}
          nameservers={page.nameservers}
          onCopyRevision={onCopyRevision}
          permissions={page.permissions}
          previewRecords={page.previewRecords}
          recordCount={page.metadata?.recordCount ?? page.view?.record_count ?? 0}
          recordTypes={page.recordTypes}
          soa={page.metadata?.soa ?? null}
          soaMalformed={soaMalformed}
          tableActions={tableActions}
        />
      ) : null}
    </PageLayout>
  )
}
