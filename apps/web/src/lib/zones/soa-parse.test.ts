import { describe, expect, it } from 'vitest'
import { formatDnsIntervalSeconds, formatSoaMailbox, parseSoaRdata } from '@/lib/zones/soa-parse'

describe('parseSoaRdata', () => {
  it('parses standard SOA RDATA', () => {
    const parsed = parseSoaRdata('ns1.infra.test. admin.infra.test. 8 3600 600 86400 60')
    expect(parsed).toEqual({
      mname: 'ns1.infra.test.',
      rname: 'admin.infra.test.',
      serial: 8,
      refresh: 3600,
      retry: 600,
      expire: 86400,
      minimum: 60,
    })
  })

  it('returns null for malformed input', () => {
    expect(parseSoaRdata('only two tokens')).toBeNull()
    expect(parseSoaRdata('')).toBeNull()
  })
})

describe('formatSoaMailbox', () => {
  it('formats rname to email', () => {
    expect(formatSoaMailbox('admin.infra.test.')).toBe('admin@infra.test')
  })
})

describe('formatDnsIntervalSeconds', () => {
  it('formats common TTL intervals', () => {
    expect(formatDnsIntervalSeconds(3600)).toBe('1 hour (3,600s)')
    expect(formatDnsIntervalSeconds(60)).toBe('1 min (60s)')
  })
})
