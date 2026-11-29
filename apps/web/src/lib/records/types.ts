/** Editable record types supported by the zone API (SOA/NS are protected). */
export const EDITABLE_RECORD_TYPES = [
  'A',
  'AAAA',
  'CNAME',
  'MX',
  'TXT',
  'PTR',
  'SRV',
  'CAA',
] as const

export type EditableRecordType = (typeof EDITABLE_RECORD_TYPES)[number]

export function isEditableRecordType(value: string): value is EditableRecordType {
  return (EDITABLE_RECORD_TYPES as readonly string[]).includes(value)
}

export const DEFAULT_RECORD_TTL = 60

/** Maximum TTL accepted by the zone API (`makeRecord`). */
export const MAX_RECORD_TTL = 2_147_483_647
