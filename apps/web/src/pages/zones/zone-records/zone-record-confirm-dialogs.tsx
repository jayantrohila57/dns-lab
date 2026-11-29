'use client'

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPanel,
  AlertDialogPopup,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { ZoneRecord, ZoneRecordWriteBody } from '@/lib/api/schemas'
import type { ZoneRecordFormValues } from '@/lib/records'
import { cn } from '@/lib/utils'

export type ConfirmCreateState = {
  kind: 'create'
  body: ZoneRecordWriteBody
  values: ZoneRecordFormValues
}

export type ConfirmEditState = {
  kind: 'edit'
  body: ZoneRecordWriteBody
  values: ZoneRecordFormValues
  before: ZoneRecordFormValues
  recordId: string
}

export type ConfirmDeleteState = {
  kind: 'delete'
  record: ZoneRecord
}

export type RecordConfirmState = ConfirmCreateState | ConfirmEditState | ConfirmDeleteState | null

function MutationPendingNotice({ label }: { label: string }) {
  return (
    <div className="border-border/60 bg-muted/40 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs">
      <Spinner className="mt-0.5 size-3.5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">Waiting for CoreDNS to verify changes.</span>
      </div>
    </div>
  )
}

type RecordConfirmSummaryFields = {
  name: string
  type: string
  ttl: number
  value: string
}

function RecordConfirmSummary({
  zoneFqdn,
  fields,
}: {
  zoneFqdn: string
  fields: RecordConfirmSummaryFields
}) {
  return (
    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2 text-sm [&_dd]:m-0 [&_dt]:m-0">
      <dt className="text-muted-foreground text-xs">Zone</dt>
      <dd className="min-w-0 font-mono text-sm break-all">{zoneFqdn}</dd>
      <dt className="text-muted-foreground text-xs">Name</dt>
      <dd className="min-w-0 font-mono text-sm break-all">{fields.name}</dd>
      <dt className="text-muted-foreground text-xs">Type</dt>
      <dd className="min-w-0 text-sm">{fields.type}</dd>
      <dt className="text-muted-foreground text-xs">TTL</dt>
      <dd className="min-w-0 text-sm tabular-nums">{fields.ttl}</dd>
      <dt className="text-muted-foreground text-xs">Value</dt>
      <dd className="min-w-0 font-mono text-sm break-all">{fields.value}</dd>
    </dl>
  )
}

function recordSummaryFieldsFromBody(body: ZoneRecordWriteBody): RecordConfirmSummaryFields {
  return {
    name: body.name,
    type: body.type,
    ttl: body.ttl,
    value: body.value,
  }
}

function recordSummaryFieldsFromRecord(record: ZoneRecord): RecordConfirmSummaryFields {
  return {
    name: record.name,
    type: record.type,
    ttl: record.ttl,
    value: record.value,
  }
}

function editFieldChanges(before: ZoneRecordFormValues, after: ZoneRecordFormValues): string[] {
  const lines: string[] = []
  const keys = new Set([...Object.keys(before), ...Object.keys(after)])
  for (const key of keys) {
    const a = before[key]
    const b = after[key]
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      lines.push(`${key}: ${String(a ?? '—')} → ${String(b ?? '—')}`)
    }
  }
  return lines
}

type ZoneRecordConfirmDialogsProps = {
  zoneFqdn: string
  confirm: RecordConfirmState
  unsavedOpen: boolean
  pendingLabel: string | null
  mutationsPending: boolean
  editHasChanges: boolean
  onCloseConfirm: () => void
  onConfirm: () => void
  onDiscardUnsaved: () => void
  onKeepEditing: () => void
}

export function ZoneRecordConfirmDialogs({
  zoneFqdn,
  confirm,
  unsavedOpen,
  pendingLabel,
  mutationsPending,
  editHasChanges,
  onCloseConfirm,
  onConfirm,
  onDiscardUnsaved,
  onKeepEditing,
}: ZoneRecordConfirmDialogsProps) {
  const confirmOpen = confirm !== null

  return (
    <>
      <AlertDialog
        onOpenChange={(open) => !open && !mutationsPending && onCloseConfirm()}
        open={confirmOpen}
      >
        <AlertDialogPopup className={cn(mutationsPending && 'pointer-events-none')}>
          {confirm?.kind === 'create' ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Create DNS record?</AlertDialogTitle>
                <AlertDialogDescription>
                  A new record will be written to the zone file after CoreDNS confirms the reload.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogPanel>
                <RecordConfirmSummary
                  fields={recordSummaryFieldsFromBody(confirm.body)}
                  zoneFqdn={zoneFqdn}
                />
              </AlertDialogPanel>
            </>
          ) : null}
          {confirm?.kind === 'edit' ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Update DNS record?</AlertDialogTitle>
                <AlertDialogDescription>
                  Review changed fields before saving.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogPanel>
                <RecordConfirmSummary
                  fields={recordSummaryFieldsFromBody(confirm.body)}
                  zoneFqdn={zoneFqdn}
                />
                <ul className="text-muted-foreground mt-3 list-inside list-disc text-xs">
                  {editFieldChanges(confirm.before, confirm.values).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </AlertDialogPanel>
            </>
          ) : null}
          {confirm?.kind === 'delete' ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete DNS record?</AlertDialogTitle>
                <AlertDialogDescription>
                  Deleting this record may affect DNS resolution for dependent services.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogPanel>
                <RecordConfirmSummary
                  fields={recordSummaryFieldsFromRecord(confirm.record)}
                  zoneFqdn={zoneFqdn}
                />
              </AlertDialogPanel>
            </>
          ) : null}
          {pendingLabel ? (
            <AlertDialogPanel className="pt-0">
              <MutationPendingNotice label={pendingLabel} />
            </AlertDialogPanel>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogClose render={<Button disabled={mutationsPending} variant="outline" />}>
              Cancel
            </AlertDialogClose>
            <Button
              disabled={mutationsPending || (confirm?.kind === 'edit' && !editHasChanges)}
              onClick={() => onConfirm()}
              variant={confirm?.kind === 'delete' ? 'destructive' : 'default'}
            >
              {confirm?.kind === 'create'
                ? 'Create Record'
                : confirm?.kind === 'edit'
                  ? 'Save Changes'
                  : 'Delete Record'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>

      <AlertDialog onOpenChange={(open) => !open && onKeepEditing()} open={unsavedOpen}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Your record form has unsaved edits. Closing will discard them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline" />}>Keep editing</AlertDialogClose>
            <Button onClick={onDiscardUnsaved} variant="destructive">
              Discard
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </>
  )
}
