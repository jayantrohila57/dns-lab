export type ParsedSoa = {
  mname: string
  rname: string
  serial: number
  refresh: number
  retry: number
  expire: number
  minimum: number
}

/** Parse SOA RDATA text as returned by the zone API (`mname rname serial refresh retry expire minimum`). */
export function parseSoaRdata(value: string): ParsedSoa | null {
  const collapsed = value.replace(/\s+/g, ' ').trim()
  if (!collapsed) {
    return null
  }

  const withoutParens = collapsed.replace(/^\(/, '').replace(/\)$/, '').trim()
  const parts = withoutParens.split(/\s+/)
  if (parts.length < 7) {
    return null
  }

  const [mname, rname] = parts
  const serial = Number.parseInt(parts[2] ?? '', 10)
  const refresh = Number.parseInt(parts[3] ?? '', 10)
  const retry = Number.parseInt(parts[4] ?? '', 10)
  const expire = Number.parseInt(parts[5] ?? '', 10)
  const minimum = Number.parseInt(parts[6] ?? '', 10)

  if (
    !mname ||
    !rname ||
    !Number.isFinite(serial) ||
    !Number.isFinite(refresh) ||
    !Number.isFinite(retry) ||
    !Number.isFinite(expire) ||
    !Number.isFinite(minimum)
  ) {
    return null
  }

  return { mname, rname, serial, refresh, retry, expire, minimum }
}

/** Convert SOA mailbox field (`admin.example.com.`) to readable email form. */
export function formatSoaMailbox(rname: string): string {
  const trimmed = rname.replace(/\.$/, '')
  const dot = trimmed.indexOf('.')
  if (dot === -1) {
    return trimmed
  }
  return `${trimmed.slice(0, dot)}@${trimmed.slice(dot + 1)}`
}

export function formatDnsIntervalSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '—'
  }
  if (seconds >= 86_400 && seconds % 86_400 === 0) {
    const days = seconds / 86_400
    return `${days} day${days === 1 ? '' : 's'} (${seconds.toLocaleString()}s)`
  }
  if (seconds >= 3_600 && seconds % 3_600 === 0) {
    const hours = seconds / 3_600
    return `${hours} hour${hours === 1 ? '' : 's'} (${seconds.toLocaleString()}s)`
  }
  if (seconds >= 60 && seconds % 60 === 0) {
    const minutes = seconds / 60
    return `${minutes} min (${seconds.toLocaleString()}s)`
  }
  return `${seconds.toLocaleString()}s`
}
