import { Link, useParams } from '@tanstack/react-router'
import { AlertCircle, Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { PageLayout } from '@/components/page-layout'
import { PageRefreshButton } from '@/components/page-refresh-button'
import { Button } from '@/components/ui/button'
import { toastManager } from '@/components/ui/toast'
import { ZonePageMeta } from '@/components/zone-page-meta'
import { useZoneRecordsPage } from '@/hooks/use-zone-records-page'
import { isApiError } from '@/lib/api/errors'
import {
  formatZoneRecordWriteError,
  shouldAssumeWriteOutcomeUncertain,
} from '@/lib/api/record-errors'
import type { ZoneRecord } from '@/lib/api/schemas'
import { appPageLayoutProps } from '@/lib/app-page-layout'
import {
  createDefaultRecordFormValues,
  formValuesFromZoneRecord,
  type ZoneRecordFormValues,
} from '@/lib/records'
import {
  type RecordConfirmState,
  ZoneRecordConfirmDialogs,
} from '@/pages/zones/zone-records/zone-record-confirm-dialogs'
import { ZoneRecordFormSheet } from '@/pages/zones/zone-records/zone-record-form-sheet'
import { ZoneRecordsTable } from '@/pages/zones/zone-records/zone-records-table'

async function copyTextWithToast(text: string, successTitle: string) {
  try {
    await navigator.clipboard.writeText(text)
    toastManager.add({ description: text, title: successTitle, type: 'success' })
  } catch {
    toastManager.add({ title: 'Could not copy to clipboard', type: 'error' })
  }
}

type SheetState =
  | { mode: 'create' }
  | { mode: 'edit'; recordId: string; baseline: ZoneRecordFormValues }
  | null

export function ZoneRecordsPage() {
  const { zone } = useParams({ strict: false })
  const page = useZoneRecordsPage(zone)

  const [sheet, setSheet] = useState<SheetState>(null)
  const [formInitial, setFormInitial] = useState<ZoneRecordFormValues>(
    createDefaultRecordFormValues(),
  )
  const [workflowRevision, setWorkflowRevision] = useState<string | null>(null)
  const [formDirty, setFormDirty] = useState(false)
  const [unsavedOpen, setUnsavedOpen] = useState(false)
  const [confirm, setConfirm] = useState<RecordConfirmState>(null)
  const [pendingLabel, setPendingLabel] = useState<string | null>(null)

  const fqdn = page.fqdn || page.view?.name || '…'

  const description = useMemo(() => {
    if (!page.view) {
      return 'Inspect and edit resource records for the selected zone.'
    }
    const kind = page.kind === 'reverse' ? 'Reverse' : 'Forward'
    return `${kind} zone ${page.view.name} — records, permissions, and CRUD via the zone API.`
  }, [page.kind, page.view])

  const notFound =
    page.isError && isApiError(page.error) && page.error.status === 404 && page.view === undefined
  const loadFailed = page.isError && !notFound && page.view === undefined

  const captureRevision = useCallback(() => {
    if (page.revision) {
      setWorkflowRevision(page.revision)
    }
  }, [page.revision])

  const closeSheet = useCallback(() => {
    setSheet(null)
    setFormDirty(false)
    setUnsavedOpen(false)
  }, [])

  const openCreate = useCallback(() => {
    if (!page.revision) {
      toastManager.add({ title: 'Zone not loaded yet', type: 'error' })
      return
    }
    captureRevision()
    setFormInitial(createDefaultRecordFormValues())
    setSheet({ mode: 'create' })
  }, [captureRevision, page.revision])

  const openEdit = useCallback(
    (record: ZoneRecord) => {
      if (!page.revision) {
        return
      }
      const parsed = formValuesFromZoneRecord(record, page.fqdn)
      if (!parsed.ok) {
        toastManager.add({ description: parsed.reason, title: 'Cannot edit record', type: 'error' })
        return
      }
      captureRevision()
      setFormInitial(parsed.values)
      setSheet({ mode: 'edit', recordId: record.id, baseline: parsed.values })
    },
    [captureRevision, page.fqdn, page.revision],
  )

  const openDelete = useCallback(
    (record: ZoneRecord) => {
      if (!page.revision) {
        return
      }
      captureRevision()
      setConfirm({ kind: 'delete', record })
    },
    [captureRevision, page.revision],
  )

  const handleRefresh = useCallback(async () => {
    await page.refetch()
    toastManager.add({ title: 'Records refreshed', type: 'success' })
  }, [page])

  const handleSheetOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        if (formDirty && !page.mutations.isPending) {
          setUnsavedOpen(true)
          return
        }
        closeSheet()
      }
    },
    [closeSheet, formDirty, page.mutations.isPending],
  )

  const handleFormContinue = useCallback(
    (values: ZoneRecordFormValues, body: import('@/lib/api/schemas').ZoneRecordWriteBody) => {
      if (sheet?.mode === 'create') {
        setConfirm({ kind: 'create', body, values })
        return
      }
      if (sheet?.mode === 'edit') {
        setConfirm({
          kind: 'edit',
          body,
          values,
          before: sheet.baseline,
          recordId: sheet.recordId,
        })
      }
    },
    [sheet],
  )

  const editHasChanges = useMemo(() => {
    if (confirm?.kind !== 'edit') {
      return true
    }
    return JSON.stringify(confirm.before) !== JSON.stringify(confirm.values)
  }, [confirm])

  const finishSuccess = useCallback(
    (title: string, recordName: string) => {
      setConfirm(null)
      setPendingLabel(null)
      closeSheet()
      page.mutations.reset()
      toastManager.add({ description: recordName, title, type: 'success' })
    },
    [closeSheet, page.mutations],
  )

  const handleMutationError = useCallback(
    async (error: unknown) => {
      setPendingLabel(null)
      const message = formatZoneRecordWriteError(error)
      toastManager.add({
        description: message,
        title: 'Record operation failed',
        type: 'error',
      })
      const mapped = page.mutations.mapError(error)
      if (mapped.shouldRefreshZone) {
        await page.refetch()
      }
      if (shouldAssumeWriteOutcomeUncertain(error)) {
        toastManager.add({
          description: 'Refresh the zone and inspect diagnostics before retrying.',
          title: 'Write outcome uncertain',
          type: 'error',
        })
      }
      if (mapped.action === 'stale_revision') {
        setWorkflowRevision(page.revision)
      }
    },
    [page],
  )

  const runConfirm = useCallback(async () => {
    if (!confirm || !workflowRevision) {
      toastManager.add({ title: 'Missing zone revision', type: 'error' })
      await page.refetch()
      return
    }

    try {
      if (confirm.kind === 'create') {
        setPendingLabel('Creating record…')
        await page.mutations.runMutation({
          kind: 'create',
          revision: workflowRevision,
          body: confirm.body,
        })
        finishSuccess('DNS record created', confirm.body.name)
      } else if (confirm.kind === 'edit') {
        setPendingLabel('Updating record…')
        await page.mutations.runMutation({
          kind: 'update',
          recordId: confirm.recordId,
          revision: workflowRevision,
          body: confirm.body,
        })
        finishSuccess('DNS record updated', confirm.body.name)
      } else if (confirm.kind === 'delete') {
        setPendingLabel('Deleting record…')
        await page.mutations.runMutation({
          kind: 'delete',
          recordId: confirm.record.id,
          revision: workflowRevision,
        })
        finishSuccess('DNS record deleted', confirm.record.name)
      }
    } catch (error) {
      await handleMutationError(error)
    }
  }, [confirm, finishSuccess, handleMutationError, page, workflowRevision])

  const tableActions = useMemo(
    () => ({
      copyName: (name: string) => {
        void copyTextWithToast(name, 'Record name copied')
      },
      copyValue: (value: string) => {
        void copyTextWithToast(value, 'Record value copied')
      },
      edit: openEdit,
      delete: openDelete,
      mutationsPending: page.mutations.isPending,
    }),
    [openDelete, openEdit, page.mutations.isPending],
  )

  return (
    <PageLayout
      {...appPageLayoutProps}
      description={description}
      title="Manage DNS Records"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <PageRefreshButton loading={page.isFetching} onRefresh={() => void handleRefresh()} />
          <Button
            className="h-8"
            disabled={notFound || loadFailed || page.mutations.isPending}
            onClick={openCreate}
            size="sm"
          >
            <Plus aria-hidden className="size-3.5" />
            Add Record
          </Button>
        </div>
      }
      details={
        <ZonePageMeta
          fqdn={fqdn !== '…' ? fqdn : null}
          kind={page.kind}
          updatedAt={page.lastUpdated}
        />
      }
    >
      {notFound ? (
        <div className="border-border/60 bg-muted/30 mb-3 flex flex-col items-start gap-2 rounded-xl border px-4 py-4 text-sm">
          <p className="font-medium">Zone not found</p>
          <p className="text-muted-foreground text-xs">
            No authoritative zone matches <span className="font-mono">{fqdn}</span>.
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
              Failed to load zone records. Ensure the API is running and the zone name is valid.
            </p>
            <Button onClick={() => void page.refetch()} size="sm" variant="outline">
              Retry
            </Button>
          </div>
        </div>
      ) : null}

      {!notFound && !loadFailed ? (
        <div className="flex flex-col gap-2">
          <ZoneRecordsTable
            actions={tableActions}
            error={page.isError && !page.view}
            isRefreshing={page.isFetching && !page.isInitialLoading}
            loading={page.isInitialLoading}
            onRetry={() => void page.refetch()}
            records={page.records}
          />
        </div>
      ) : null}

      <ZoneRecordFormSheet
        initialValues={formInitial}
        mode={sheet?.mode ?? 'create'}
        onContinue={handleFormContinue}
        onDirtyChange={setFormDirty}
        onOpenChange={handleSheetOpenChange}
        open={sheet !== null}
        submitDisabled={page.mutations.isPending}
        zoneFqdn={page.fqdn}
      />

      <ZoneRecordConfirmDialogs
        confirm={confirm}
        editHasChanges={editHasChanges}
        mutationsPending={page.mutations.isPending}
        onCloseConfirm={() => !page.mutations.isPending && setConfirm(null)}
        onConfirm={() => void runConfirm()}
        onDiscardUnsaved={() => {
          setUnsavedOpen(false)
          closeSheet()
        }}
        onKeepEditing={() => setUnsavedOpen(false)}
        pendingLabel={pendingLabel}
        unsavedOpen={unsavedOpen}
        zoneFqdn={page.fqdn}
      />
    </PageLayout>
  )
}
