import { z } from 'zod'
import type { ZoneRecordWriteBody } from '@/lib/api/schemas'
import { ownerNameForApiPayload, validateOwnerNameInput } from '@/lib/records/names'
import { parseRdata, serializeRdata } from '@/lib/records/rdata'
import {
  DEFAULT_RECORD_TTL,
  EDITABLE_RECORD_TYPES,
  type EditableRecordType,
  isEditableRecordType,
  MAX_RECORD_TTL,
} from '@/lib/records/types'

const ttlSchema = z
  .number()
  .int('TTL must be a whole number')
  .min(0, 'TTL cannot be negative')
  .max(MAX_RECORD_TTL, `TTL cannot exceed ${MAX_RECORD_TTL.toLocaleString()}`)

const recordTypeSchema = z
  .string()
  .transform((v) => v.toUpperCase().trim())
  .refine(isEditableRecordType, 'Select a supported record type')

const ownerNameSchema = z.string().trim().min(1, 'Record name is required')

const ipv4Field = z
  .string()
  .trim()
  .min(1, 'IPv4 address is required')
  .regex(
    /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/,
    'Enter a valid IPv4 address',
  )

const ipv6Field = z.string().trim().min(1, 'IPv6 address is required')

const domainTargetField = z.string().trim().min(1, 'Target domain is required')

const mxSchema = z.object({
  priority: z.number().int().min(0).max(65535),
  exchange: domainTargetField,
})

const srvSchema = z.object({
  priority: z.number().int().min(0).max(65535),
  weight: z.number().int().min(0).max(65535),
  port: z.number().int().min(0).max(65535),
  target: domainTargetField,
})

const caaSchema = z.object({
  flags: z.number().int().min(0).max(255),
  tag: z
    .string()
    .trim()
    .min(1, 'CAA tag is required')
    .regex(/^[a-z0-9]+$/i, 'CAA tag must be alphanumeric'),
  value: z.string().trim().min(1, 'CAA value is required'),
})

const baseFormSchema = z.object({
  recordType: recordTypeSchema,
  ownerName: ownerNameSchema,
  ttl: ttlSchema,
})

function rdataFieldsSchema(type: EditableRecordType) {
  switch (type) {
    case 'A':
      return z.object({ ipv4: ipv4Field })
    case 'AAAA':
      return z.object({ ipv6: ipv6Field })
    case 'CNAME':
    case 'PTR':
      return z.object({ target: domainTargetField })
    case 'MX':
      return mxSchema
    case 'TXT':
      return z.object({ text: z.string().min(1, 'Text content is required') })
    case 'SRV':
      return srvSchema
    case 'CAA':
      return caaSchema
    default: {
      const _exhaustive: never = type
      return z.object({ _: z.never() }).superRefine(() => _exhaustive)
    }
  }
}

export type ZoneRecordFormValues = {
  recordType: EditableRecordType
  ownerName: string
  ttl: number
} & Record<string, unknown>

export function createDefaultRecordFormValues(
  recordType: EditableRecordType = 'A',
): ZoneRecordFormValues {
  const base = {
    recordType,
    ownerName: '',
    ttl: DEFAULT_RECORD_TTL,
  }
  switch (recordType) {
    case 'A':
      return { ...base, ipv4: '' }
    case 'AAAA':
      return { ...base, ipv6: '' }
    case 'CNAME':
    case 'PTR':
      return { ...base, target: '' }
    case 'MX':
      return { ...base, priority: 10, exchange: '' }
    case 'TXT':
      return { ...base, text: '' }
    case 'SRV':
      return { ...base, priority: 10, weight: 5, port: 443, target: '' }
    case 'CAA':
      return { ...base, flags: 0, tag: 'issue', value: '' }
    default: {
      const _exhaustive: never = recordType
      return _exhaustive
    }
  }
}

export function validateZoneRecordForm(
  values: ZoneRecordFormValues,
  zoneFqdn: string,
):
  | { success: true; body: ZoneRecordWriteBody }
  | { success: false; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {}

  const ownerError = validateOwnerNameInput(values.ownerName, zoneFqdn)
  if (ownerError) {
    fieldErrors.ownerName = ownerError
  }

  const baseResult = baseFormSchema.safeParse(values)
  if (!baseResult.success) {
    for (const issue of baseResult.error.issues) {
      const path = issue.path[0]
      if (typeof path === 'string') {
        fieldErrors[path] = issue.message
      }
    }
  }

  const type = values.recordType
  if (!isEditableRecordType(type)) {
    fieldErrors.recordType = 'Select a supported record type'
    return { success: false, fieldErrors }
  }

  const rdataResult = rdataFieldsSchema(type).safeParse(values)
  if (!rdataResult.success) {
    for (const issue of rdataResult.error.issues) {
      const path = issue.path[0]
      if (typeof path === 'string') {
        fieldErrors[path] = issue.message
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors }
  }

  const typeParsed = recordTypeSchema.parse(values.recordType)
  const ttl = ttlSchema.parse(values.ttl)
  const rdataFields = rdataFieldsSchema(typeParsed).parse(values)
  const value = serializeRdata(typeParsed, rdataFields)

  return {
    success: true,
    body: {
      name: ownerNameForApiPayload(values.ownerName),
      type: typeParsed,
      ttl,
      value,
    },
  }
}

/** Build form defaults from an existing API record (edit flow). */
export function formValuesFromZoneRecord(
  record: { name: string; type: string; ttl: number; value: string; editable: boolean },
  zoneFqdn: string,
):
  | { ok: true; values: ZoneRecordFormValues }
  | { ok: false; reason: string; partial?: ZoneRecordFormValues } {
  if (!record.editable) {
    return { ok: false, reason: 'This record is protected and cannot be edited' }
  }

  const type = record.type.toUpperCase()
  if (!isEditableRecordType(type)) {
    return { ok: false, reason: `Record type ${record.type} is not editable via the UI` }
  }

  const parsed = parseRdata(type, record.value)
  if (!parsed.ok) {
    return {
      ok: false,
      reason: parsed.reason,
      partial: {
        ...createDefaultRecordFormValues(type),
        ownerName: relativeOwnerDisplayName(record.name, zoneFqdn),
        ttl: record.ttl,
      },
    }
  }

  const defaults = createDefaultRecordFormValues(type)
  const fields = parsed.data
  const values: ZoneRecordFormValues = {
    ...defaults,
    recordType: type,
    ownerName: relativeOwnerDisplayName(record.name, zoneFqdn),
    ttl: record.ttl,
    ...spreadParsedFields(fields),
  }

  return { ok: true, values }
}

function spreadParsedFields(
  parsed: import('@/lib/records/rdata').ParsedRdata,
): Record<string, unknown> {
  switch (parsed.type) {
    case 'A':
      return { ipv4: parsed.ipv4 }
    case 'AAAA':
      return { ipv6: parsed.ipv6 }
    case 'CNAME':
    case 'PTR':
      return { target: stripTrailingDot(parsed.target) }
    case 'MX':
      return { priority: parsed.priority, exchange: stripTrailingDot(parsed.exchange) }
    case 'TXT':
      return { text: parsed.text }
    case 'SRV':
      return {
        priority: parsed.priority,
        weight: parsed.weight,
        port: parsed.port,
        target: stripTrailingDot(parsed.target),
      }
    case 'CAA':
      return { flags: parsed.flags, tag: parsed.tag, value: parsed.value }
    default: {
      const _exhaustive: never = parsed
      return _exhaustive
    }
  }
}

function stripTrailingDot(name: string): string {
  return name.replace(/\.$/, '')
}

/** Prefer zone-relative display for edit forms when the owner is inside the zone. */
export function relativeOwnerDisplayName(ownerFqdn: string, zoneFqdn: string): string {
  const owner = ownerFqdn.endsWith('.') ? ownerFqdn : `${ownerFqdn}.`
  const zone = zoneFqdn.endsWith('.') ? zoneFqdn : `${zoneFqdn}.`
  if (owner === zone) {
    return '@'
  }
  if (owner.endsWith(`.${zone}`)) {
    return owner.slice(0, owner.length - zone.length).replace(/\.$/, '')
  }
  return owner.replace(/\.$/, '')
}

export const editableRecordTypeOptions = [...EDITABLE_RECORD_TYPES]
