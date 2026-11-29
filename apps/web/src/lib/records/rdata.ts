import { type EditableRecordType, isEditableRecordType } from '@/lib/records/types'

export type ParsedA = { ipv4: string }
export type ParsedAAAA = { ipv6: string }
export type ParsedCname = { target: string }
export type ParsedMx = { priority: number; exchange: string }
export type ParsedTxt = { text: string }
export type ParsedPtr = { target: string }
export type ParsedSrv = { priority: number; weight: number; port: number; target: string }
export type ParsedCaa = { flags: number; tag: string; value: string }

export type ParsedRdata =
  | ({ type: 'A' } & ParsedA)
  | ({ type: 'AAAA' } & ParsedAAAA)
  | ({ type: 'CNAME' } & ParsedCname)
  | ({ type: 'MX' } & ParsedMx)
  | ({ type: 'TXT' } & ParsedTxt)
  | ({ type: 'PTR' } & ParsedPtr)
  | ({ type: 'SRV' } & ParsedSrv)
  | ({ type: 'CAA' } & ParsedCaa)

const IPV4_PATTERN = /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/

function collapseWs(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function ensureFqdn(target: string): string {
  const t = target.trim()
  if (!t) {
    return ''
  }
  return t.endsWith('.') ? t : `${t}.`
}

/** Serialize structured fields into master-file RDATA for the API `value` field. */
export function serializeRdata(type: EditableRecordType, fields: Record<string, unknown>): string {
  switch (type) {
    case 'A': {
      const ipv4 = String(fields.ipv4 ?? '').trim()
      return ipv4
    }
    case 'AAAA': {
      const ipv6 = String(fields.ipv6 ?? '').trim()
      return ipv6
    }
    case 'CNAME':
    case 'PTR': {
      const target = ensureFqdn(String(fields.target ?? ''))
      return target
    }
    case 'MX': {
      const priority = Number(fields.priority)
      const exchange = ensureFqdn(String(fields.exchange ?? ''))
      return `${priority} ${exchange}`
    }
    case 'TXT': {
      const text = String(fields.text ?? '')
      return serializeTxtRdata(text)
    }
    case 'SRV': {
      const priority = Number(fields.priority)
      const weight = Number(fields.weight)
      const port = Number(fields.port)
      const target = ensureFqdn(String(fields.target ?? ''))
      return `${priority} ${weight} ${port} ${target}`
    }
    case 'CAA': {
      const flags = Number(fields.flags)
      const tag = String(fields.tag ?? '').trim()
      const value = String(fields.value ?? '').trim()
      return `${flags} ${tag} "${value}"`
    }
    default: {
      const _exhaustive: never = type
      throw new Error(`Unsupported record type: ${_exhaustive}`)
    }
  }
}

/** Master-file TXT quoting for a single character string. */
export function serializeTxtRdata(text: string): string {
  const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  return `"${escaped}"`
}

export type ParseRdataResult = { ok: true; data: ParsedRdata } | { ok: false; reason: string }

export function parseRdata(type: string, value: string): ParseRdataResult {
  const normalizedType = type.toUpperCase().trim()
  if (!isEditableRecordType(normalizedType)) {
    return { ok: false, reason: `Unsupported record type: ${type}` }
  }

  const raw = value.trim()
  if (!raw) {
    return { ok: false, reason: 'Empty record value' }
  }

  switch (normalizedType) {
    case 'A': {
      if (!IPV4_PATTERN.test(raw)) {
        return { ok: false, reason: 'Invalid IPv4 address' }
      }
      return { ok: true, data: { type: 'A', ipv4: raw } }
    }
    case 'AAAA': {
      if (!isPlausibleIpv6(raw)) {
        return { ok: false, reason: 'Invalid IPv6 address' }
      }
      return { ok: true, data: { type: 'AAAA', ipv6: raw } }
    }
    case 'CNAME':
    case 'PTR': {
      const target = raw.split(/\s+/)[0] ?? ''
      if (!target) {
        return { ok: false, reason: 'Missing domain target' }
      }
      return {
        ok: true,
        data: normalizedType === 'CNAME' ? { type: 'CNAME', target } : { type: 'PTR', target },
      }
    }
    case 'MX': {
      const parts = collapseWs(raw).split(' ')
      if (parts.length < 2) {
        return { ok: false, reason: 'MX value must be priority and mail server' }
      }
      const priority = Number.parseInt(parts[0] ?? '', 10)
      const exchange = parts.slice(1).join(' ')
      if (!Number.isFinite(priority)) {
        return { ok: false, reason: 'Invalid MX priority' }
      }
      return { ok: true, data: { type: 'MX', priority, exchange } }
    }
    case 'TXT': {
      const parsed = parseTxtRdata(raw)
      if (parsed === null) {
        return { ok: false, reason: 'Malformed TXT RDATA' }
      }
      return { ok: true, data: { type: 'TXT', text: parsed } }
    }
    case 'SRV': {
      const parts = collapseWs(raw).split(' ')
      if (parts.length < 4) {
        return { ok: false, reason: 'SRV value must be priority weight port target' }
      }
      const priority = Number.parseInt(parts[0] ?? '', 10)
      const weight = Number.parseInt(parts[1] ?? '', 10)
      const port = Number.parseInt(parts[2] ?? '', 10)
      const target = parts.slice(3).join(' ')
      if (![priority, weight, port].every(Number.isFinite)) {
        return { ok: false, reason: 'Invalid SRV numeric fields' }
      }
      return { ok: true, data: { type: 'SRV', priority, weight, port, target } }
    }
    case 'CAA': {
      const parts = collapseWs(raw).split(' ')
      if (parts.length < 3) {
        return { ok: false, reason: 'CAA value must be flags tag "value"' }
      }
      const flags = Number.parseInt(parts[0] ?? '', 10)
      const tag = parts[1] ?? ''
      const valuePart = raw.slice(raw.indexOf(tag) + tag.length).trim()
      const caaValue = parseQuotedToken(valuePart)
      if (!Number.isFinite(flags) || !tag || caaValue === null) {
        return { ok: false, reason: 'Malformed CAA RDATA' }
      }
      return { ok: true, data: { type: 'CAA', flags, tag, value: caaValue } }
    }
    default: {
      const _exhaustive: never = normalizedType
      return { ok: false, reason: `Unsupported type: ${_exhaustive}` }
    }
  }
}

/** Parse master-file TXT RDATA into plain text (single quoted string). */
export function parseTxtRdata(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed.startsWith('"')) {
    return trimmed.length > 0 ? trimmed : null
  }

  let i = 1
  let out = ''
  while (i < trimmed.length) {
    const ch = trimmed[i]
    if (ch === '\\' && i + 1 < trimmed.length) {
      out += trimmed[i + 1]
      i += 2
      continue
    }
    if (ch === '"') {
      const rest = trimmed.slice(i + 1).trim()
      if (rest.length > 0) {
        return null
      }
      return out
    }
    if (ch === undefined) {
      return null
    }
    out += ch
    i += 1
  }
  return null
}

function parseQuotedToken(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed.startsWith('"')) {
    return trimmed || null
  }
  return parseTxtRdata(trimmed)
}

function isPlausibleIpv6(value: string): boolean {
  if (!value.includes(':')) {
    return false
  }
  const normalized = value.toLowerCase()
  if (normalized === '::') {
    return true
  }
  return /^[0-9a-f:.]+$/i.test(normalized)
}

export function parsedRdataToFormFields(parsed: ParsedRdata): Record<string, string | number> {
  switch (parsed.type) {
    case 'A':
      return { ipv4: parsed.ipv4 }
    case 'AAAA':
      return { ipv6: parsed.ipv6 }
    case 'CNAME':
    case 'PTR':
      return { target: parsed.target.replace(/\.$/, '') }
    case 'MX':
      return { priority: parsed.priority, exchange: parsed.exchange.replace(/\.$/, '') }
    case 'TXT':
      return { text: parsed.text }
    case 'SRV':
      return {
        priority: parsed.priority,
        weight: parsed.weight,
        port: parsed.port,
        target: parsed.target.replace(/\.$/, ''),
      }
    case 'CAA':
      return { flags: parsed.flags, tag: parsed.tag, value: parsed.value }
    default: {
      const _exhaustive: never = parsed
      return _exhaustive
    }
  }
}
