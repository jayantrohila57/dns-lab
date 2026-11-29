'use client'

import {
  ArrowLeftRight,
  AtSign,
  Clock,
  FileKey,
  FileText,
  Flag,
  Globe,
  Globe2,
  Link2,
  ListOrdered,
  type LucideIcon,
  Mail,
  Pencil,
  Plug,
  PlusCircle,
  Radio,
  Scale,
  Server,
  Shield,
  Tag,
  Text,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  FieldLabelWithIcon,
  fieldLabelIconClassName,
} from '@/components/dashboardcn/ui/field-label-with-icon'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Fieldset, FieldsetLegend } from '@/components/ui/fieldset'
import { Form } from '@/components/ui/form'
import { Group, GroupSeparator, GroupText } from '@/components/ui/group'
import { Input } from '@/components/ui/input'
import { NumberField, NumberFieldGroup, NumberFieldInput } from '@/components/ui/number-field'
import { Select, SelectButton, SelectItem, SelectPopup, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { ZoneRecordWriteBody } from '@/lib/api/schemas'
import { RecordTypeIcon } from '@/lib/overview/record-type-icon'
import {
  createDefaultRecordFormValues,
  editableRecordTypeOptions,
  previewOwnerFqdn,
  validateZoneRecordForm,
  type ZoneRecordFormValues,
} from '@/lib/records'
import type { EditableRecordType } from '@/lib/records/types'

type ZoneRecordFormSheetProps = {
  open: boolean
  mode: 'create' | 'edit'
  zoneFqdn: string
  initialValues: ZoneRecordFormValues
  submitDisabled?: boolean
  onOpenChange: (open: boolean) => void
  onDirtyChange?: (dirty: boolean) => void
  onContinue: (values: ZoneRecordFormValues, body: ZoneRecordWriteBody) => void
}

/** Matches SelectButton default trigger (`min-h-9` / `sm:min-h-8`) and Input control row height. */
const formControlWidth = 'w-full'
const formControlHeight = 'min-h-9 sm:min-h-8'
const inputControlClassName = `${formControlWidth} ${formControlHeight} items-center`
const numberFieldGroupClassName = `${formControlWidth} ${formControlHeight} items-center`
const metadataGroupTextClassName = `${formControlHeight} items-center`

function fieldState(fieldErrors: Record<string, string>, name: string) {
  const message = fieldErrors[name]
  return {
    ariaInvalid: message ? true : undefined,
    message,
  }
}

function RecordFieldError({
  fieldErrors,
  name,
}: {
  fieldErrors: Record<string, string>
  name: string
}) {
  const { message } = fieldState(fieldErrors, name)
  if (!message) {
    return null
  }
  return <FieldError match>{message}</FieldError>
}

/** Zone FQDN and fixed DNS class (API is IN-only; class is not writable). */
function FieldsetLegendWithIcon({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <FieldsetLegend className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className={fieldLabelIconClassName} />
      {children}
    </FieldsetLegend>
  )
}

function ZoneMetadataGroup({ zoneFqdn }: { zoneFqdn: string }) {
  return (
    <Group className={`${formControlWidth} ${formControlHeight}`}>
      <GroupText
        className={`min-w-0 flex-1 justify-start gap-1.5 font-mono tabular-nums ${metadataGroupTextClassName}`}
      >
        <Globe aria-hidden className={fieldLabelIconClassName} />
        <span className="truncate">{zoneFqdn}</span>
      </GroupText>
      <GroupSeparator />
      <GroupText className={`shrink-0 gap-1.5 tabular-nums ${metadataGroupTextClassName}`}>
        <Shield aria-hidden className={fieldLabelIconClassName} />
        <span className="font-sans text-xs font-medium text-muted-foreground">Class</span>
        <span className="font-mono">IN</span>
      </GroupText>
    </Group>
  )
}

function FqdnPreviewCallout({ fqdn }: { fqdn: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs">
      <span className="text-muted-foreground">Resolves to </span>
      <span className="font-mono text-foreground">{fqdn}</span>
    </div>
  )
}

function RdataFields({
  recordType,
  register,
  control,
  fieldErrors,
}: {
  recordType: EditableRecordType
  register: ReturnType<typeof useForm<ZoneRecordFormValues>>['register']
  control: ReturnType<typeof useForm<ZoneRecordFormValues>>['control']
  fieldErrors: Record<string, string>
}) {
  switch (recordType) {
    case 'A': {
      const ipv4 = fieldState(fieldErrors, 'ipv4')
      return (
        <Field>
          <FieldLabelWithIcon icon={Globe}>IPv4 address</FieldLabelWithIcon>
          <Input
            aria-invalid={ipv4.ariaInvalid}
            className={inputControlClassName}
            placeholder="127.0.0.1"
            size="default"
            {...register('ipv4')}
          />
          <FieldDescription>Dotted-decimal IPv4 address for this owner name.</FieldDescription>
          <RecordFieldError fieldErrors={fieldErrors} name="ipv4" />
        </Field>
      )
    }
    case 'AAAA': {
      const ipv6 = fieldState(fieldErrors, 'ipv6')
      return (
        <Field>
          <FieldLabelWithIcon icon={Globe2}>IPv6 address</FieldLabelWithIcon>
          <Input
            aria-invalid={ipv6.ariaInvalid}
            className={inputControlClassName}
            placeholder="::1"
            size="default"
            {...register('ipv6')}
          />
          <FieldDescription>
            Standard IPv6 notation (compressed forms such as ::1 are allowed).
          </FieldDescription>
          <RecordFieldError fieldErrors={fieldErrors} name="ipv6" />
        </Field>
      )
    }
    case 'CNAME':
    case 'PTR': {
      const target = fieldState(fieldErrors, 'target')
      return (
        <Field>
          <FieldLabelWithIcon icon={recordType === 'CNAME' ? Link2 : ArrowLeftRight}>
            {recordType === 'CNAME' ? 'Target domain' : 'PTR target'}
          </FieldLabelWithIcon>
          <Input
            aria-invalid={target.ariaInvalid}
            className={inputControlClassName}
            placeholder="app.infra.test."
            size="default"
            {...register('target')}
          />
          <FieldDescription>
            {recordType === 'CNAME'
              ? 'Canonical name this alias points to; use an absolute name with a trailing dot when possible.'
              : 'Domain name this PTR record references; use an absolute name with a trailing dot when possible.'}
          </FieldDescription>
          <RecordFieldError fieldErrors={fieldErrors} name="target" />
        </Field>
      )
    }
    case 'MX':
      return (
        <Fieldset className="flex flex-col gap-4">
          <FieldsetLegendWithIcon icon={Mail}>Mail exchange</FieldsetLegendWithIcon>
          <Field>
            <FieldLabelWithIcon icon={ListOrdered}>Priority</FieldLabelWithIcon>
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <NumberField
                  max={65_535}
                  min={0}
                  onValueChange={(v) => field.onChange(v ?? 10)}
                  size="default"
                  value={typeof field.value === 'number' ? field.value : 10}
                >
                  <NumberFieldGroup className={numberFieldGroupClassName}>
                    <NumberFieldInput
                      aria-invalid={fieldState(fieldErrors, 'priority').ariaInvalid}
                      className="text-start"
                    />
                  </NumberFieldGroup>
                </NumberField>
              )}
            />
            <FieldDescription>
              Lower values are tried first when multiple MX records exist.
            </FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="priority" />
          </Field>
          <Field>
            <FieldLabelWithIcon icon={Server}>Mail server</FieldLabelWithIcon>
            <Input
              aria-invalid={fieldState(fieldErrors, 'exchange').ariaInvalid}
              className={inputControlClassName}
              placeholder="mail.infra.test."
              size="default"
              {...register('exchange')}
            />
            <FieldDescription>
              Hostname of the mail exchanger; prefer a fully qualified name with a trailing dot.
            </FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="exchange" />
          </Field>
        </Fieldset>
      )
    case 'TXT': {
      const text = fieldState(fieldErrors, 'text')
      return (
        <Field>
          <FieldLabelWithIcon icon={FileText}>Text content</FieldLabelWithIcon>
          <Textarea
            aria-invalid={text.ariaInvalid}
            placeholder="environment=development"
            rows={3}
            {...register('text')}
          />
          <FieldDescription>
            Serialized with master-file quoting when sent to the API.
          </FieldDescription>
          <RecordFieldError fieldErrors={fieldErrors} name="text" />
        </Field>
      )
    }
    case 'SRV':
      return (
        <Fieldset className="flex flex-col gap-4">
          <FieldsetLegendWithIcon icon={Radio}>Service location</FieldsetLegendWithIcon>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { key: 'priority' as const, icon: ListOrdered },
                { key: 'weight' as const, icon: Scale },
                { key: 'port' as const, icon: Plug },
              ] as const
            ).map(({ key, icon }) => (
              <Field key={key}>
                <FieldLabelWithIcon className="capitalize" icon={icon}>
                  {key}
                </FieldLabelWithIcon>
                <Controller
                  control={control}
                  name={key}
                  render={({ field }) => (
                    <NumberField
                      max={65_535}
                      min={0}
                      onValueChange={(v) => field.onChange(v ?? 0)}
                      size="default"
                      value={typeof field.value === 'number' ? field.value : 0}
                    >
                      <NumberFieldGroup className={numberFieldGroupClassName}>
                        <NumberFieldInput
                          aria-invalid={fieldState(fieldErrors, key).ariaInvalid}
                          className="text-start"
                        />
                      </NumberFieldGroup>
                    </NumberField>
                  )}
                />
                <FieldDescription>
                  {key === 'priority'
                    ? 'Lower priority targets are preferred.'
                    : key === 'weight'
                      ? 'Relative weight among targets with the same priority.'
                      : 'TCP or UDP port for the service on the target host.'}
                </FieldDescription>
                <RecordFieldError fieldErrors={fieldErrors} name={key} />
              </Field>
            ))}
          </div>
          <Field>
            <FieldLabelWithIcon icon={Server}>Target host</FieldLabelWithIcon>
            <Input
              aria-invalid={fieldState(fieldErrors, 'target').ariaInvalid}
              className={inputControlClassName}
              placeholder="app.infra.test."
              size="default"
              {...register('target')}
            />
            <FieldDescription>
              Host providing the service; use an absolute name with a trailing dot when possible.
            </FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="target" />
          </Field>
        </Fieldset>
      )
    case 'CAA':
      return (
        <Fieldset className="flex flex-col gap-4">
          <FieldsetLegendWithIcon icon={FileKey}>Certification authority</FieldsetLegendWithIcon>
          <Field>
            <FieldLabelWithIcon icon={Flag}>Flags</FieldLabelWithIcon>
            <Controller
              control={control}
              name="flags"
              render={({ field }) => (
                <NumberField
                  max={255}
                  min={0}
                  onValueChange={(v) => field.onChange(v ?? 0)}
                  size="default"
                  value={typeof field.value === 'number' ? field.value : 0}
                >
                  <NumberFieldGroup className={numberFieldGroupClassName}>
                    <NumberFieldInput
                      aria-invalid={fieldState(fieldErrors, 'flags').ariaInvalid}
                      className="text-start"
                    />
                  </NumberFieldGroup>
                </NumberField>
              )}
            />
            <FieldDescription>
              Typically 0; non-zero flag bits are reserved for extensions.
            </FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="flags" />
          </Field>
          <Field>
            <FieldLabelWithIcon icon={Tag}>Tag</FieldLabelWithIcon>
            <Input
              aria-invalid={fieldState(fieldErrors, 'tag').ariaInvalid}
              className={inputControlClassName}
              placeholder="issue"
              size="default"
              {...register('tag')}
            />
            <FieldDescription>Property tag such as issue, issuewild, or iodef.</FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="tag" />
          </Field>
          <Field>
            <FieldLabelWithIcon icon={Text}>Value</FieldLabelWithIcon>
            <Input
              aria-invalid={fieldState(fieldErrors, 'value').ariaInvalid}
              className={inputControlClassName}
              placeholder="letsencrypt.org"
              size="default"
              {...register('value')}
            />
            <FieldDescription>
              CA domain or contact URI authorized by this CAA record.
            </FieldDescription>
            <RecordFieldError fieldErrors={fieldErrors} name="value" />
          </Field>
        </Fieldset>
      )
    default: {
      const _exhaustive: never = recordType
      return _exhaustive
    }
  }
}

export function ZoneRecordFormSheet({
  open,
  mode,
  zoneFqdn,
  initialValues,
  submitDisabled = false,
  onOpenChange,
  onDirtyChange,
  onContinue,
}: ZoneRecordFormSheetProps) {
  const form = useForm<ZoneRecordFormValues>({
    defaultValues: initialValues,
    values: open ? initialValues : undefined,
  })

  const recordType = form.watch('recordType') as EditableRecordType
  const ownerName = form.watch('ownerName')
  const fqdnPreview = previewOwnerFqdn(ownerName, zoneFqdn)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    onDirtyChange?.(form.formState.isDirty)
  }, [form.formState.isDirty, onDirtyChange])

  const onTypeChange = (next: string | null) => {
    const type = (next ?? 'A').toUpperCase() as EditableRecordType
    const defaults = createDefaultRecordFormValues(type)
    form.reset({
      ...defaults,
      ownerName: form.getValues('ownerName'),
      ttl: form.getValues('ttl'),
      recordType: type,
    })
    setFieldErrors({})
  }

  const onSubmit = form.handleSubmit((values) => {
    const result = validateZoneRecordForm(values, zoneFqdn)
    if (!result.success) {
      setFieldErrors(result.fieldErrors)
      return
    }
    setFieldErrors({})
    onContinue(values, result.body)
  })

  const owner = fieldState(fieldErrors, 'ownerName')
  const ttl = fieldState(fieldErrors, 'ttl')
  const recordTypeError = fieldState(fieldErrors, 'recordType')

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetPopup showCloseButton={!submitDisabled} side="right" variant="inset">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {mode === 'create' ? (
              <PlusCircle
                aria-hidden
                className="text-muted-foreground size-4 shrink-0 opacity-80"
              />
            ) : (
              <Pencil aria-hidden className="text-muted-foreground size-4 shrink-0 opacity-80" />
            )}
            {mode === 'create' ? 'Add record' : 'Edit record'}
          </SheetTitle>
          <SheetDescription>
            {mode === 'create'
              ? 'Create a new editable record in this zone.'
              : 'Update an existing editable record.'}
          </SheetDescription>
        </SheetHeader>
        <SheetPanel>
          <Form className="flex flex-col gap-5" id="zone-record-form" onSubmit={onSubmit}>
            <Field>
              <FieldLabelWithIcon icon={Globe}>Zone</FieldLabelWithIcon>
              <ZoneMetadataGroup zoneFqdn={zoneFqdn} />
              <FieldDescription>
                Read-only zone apex and DNS class (Internet only) for this record.
              </FieldDescription>
            </Field>

            <Fieldset className="flex flex-col gap-4">
              <Field>
                <FieldLabelWithIcon
                  adornment={
                    <RecordTypeIcon className={fieldLabelIconClassName} type={recordType} />
                  }
                >
                  Record type
                </FieldLabelWithIcon>
                <Select onValueChange={onTypeChange} value={recordType}>
                  <SelectButton
                    aria-invalid={recordTypeError.ariaInvalid}
                    className={formControlWidth}
                    size="default"
                  >
                    <SelectValue>
                      {(value) => (
                        <span className="inline-flex items-center gap-1.5">
                          <RecordTypeIcon
                            className="size-3.5 shrink-0 opacity-80"
                            type={String(value)}
                          />
                          {value}
                        </span>
                      )}
                    </SelectValue>
                  </SelectButton>
                  <SelectPopup>
                    {editableRecordTypeOptions.map((type) => (
                      <SelectItem key={type} value={type}>
                        <span className="inline-flex items-center gap-1.5">
                          <RecordTypeIcon className="size-3.5 shrink-0 opacity-80" type={type} />
                          {type}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
                <FieldDescription>
                  RR type for this owner; changing type resets record-specific fields to defaults.
                </FieldDescription>
                <RecordFieldError fieldErrors={fieldErrors} name="recordType" />
              </Field>
              <Field>
                <FieldLabelWithIcon icon={AtSign}>Name</FieldLabelWithIcon>
                <Input
                  aria-invalid={owner.ariaInvalid}
                  className={inputControlClassName}
                  placeholder="@"
                  size="default"
                  {...form.register('ownerName')}
                />
                <FieldDescription>
                  Relative name, @ for the zone apex, or a fully qualified domain name.
                </FieldDescription>
                {fqdnPreview ? <FqdnPreviewCallout fqdn={fqdnPreview} /> : null}
                <RecordFieldError fieldErrors={fieldErrors} name="ownerName" />
              </Field>
              <Field>
                <FieldLabelWithIcon icon={Clock}>TTL</FieldLabelWithIcon>
                <Controller
                  control={form.control}
                  name="ttl"
                  render={({ field }) => (
                    <NumberField
                      max={2_147_483_647}
                      min={0}
                      onValueChange={(v) => field.onChange(v ?? 60)}
                      size="default"
                      value={typeof field.value === 'number' ? field.value : 60}
                    >
                      <NumberFieldGroup className={numberFieldGroupClassName}>
                        <NumberFieldInput aria-invalid={ttl.ariaInvalid} className="text-start" />
                      </NumberFieldGroup>
                    </NumberField>
                  )}
                />
                <FieldDescription>
                  Time to live in seconds; how long resolvers may cache this record.
                </FieldDescription>
                <RecordFieldError fieldErrors={fieldErrors} name="ttl" />
              </Field>
            </Fieldset>

            <Separator />

            <Fieldset className="flex flex-col gap-4">
              <FieldsetLegendWithIcon icon={Text}>Record data</FieldsetLegendWithIcon>
              <RdataFields
                control={form.control}
                fieldErrors={fieldErrors}
                recordType={recordType}
                register={form.register}
              />
            </Fieldset>
          </Form>
        </SheetPanel>
        <SheetFooter>
          <Button
            disabled={submitDisabled}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button disabled={submitDisabled} form="zone-record-form" type="submit">
            Continue
          </Button>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  )
}
