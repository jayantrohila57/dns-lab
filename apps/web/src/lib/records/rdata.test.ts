import { describe, expect, it } from 'vitest'
import { parseRdata, parseTxtRdata, serializeRdata, serializeTxtRdata } from '@/lib/records/rdata'

describe('RDATA serialization', () => {
  it('serializes A and AAAA', () => {
    expect(serializeRdata('A', { ipv4: '127.0.0.1' })).toBe('127.0.0.1')
    expect(serializeRdata('AAAA', { ipv6: '::1' })).toBe('::1')
  })

  it('serializes domain targets with trailing dots', () => {
    expect(serializeRdata('CNAME', { target: 'app.infra.test' })).toBe('app.infra.test.')
    expect(serializeRdata('PTR', { target: 'host.example.com.' })).toBe('host.example.com.')
  })

  it('serializes MX, SRV, and CAA', () => {
    expect(serializeRdata('MX', { priority: 10, exchange: 'mail.infra.test.' })).toBe(
      '10 mail.infra.test.',
    )
    expect(
      serializeRdata('SRV', { priority: 10, weight: 5, port: 443, target: 'app.infra.test.' }),
    ).toBe('10 5 443 app.infra.test.')
    expect(serializeRdata('CAA', { flags: 0, tag: 'issue', value: 'letsencrypt.org' })).toBe(
      '0 issue "letsencrypt.org"',
    )
  })

  it('quotes and escapes TXT', () => {
    expect(serializeTxtRdata('environment=development')).toBe('"environment=development"')
    expect(serializeTxtRdata('say "hi"')).toBe('"say \\"hi\\""')
  })
})

describe('RDATA parsing', () => {
  it('round-trips common types', () => {
    expect(parseRdata('A', '127.0.0.1')).toMatchObject({
      ok: true,
      data: { type: 'A', ipv4: '127.0.0.1' },
    })
    expect(parseRdata('AAAA', '::1')).toMatchObject({
      ok: true,
      data: { type: 'AAAA', ipv6: '::1' },
    })
    expect(parseRdata('CNAME', 'app.infra.test.')).toMatchObject({
      ok: true,
      data: { type: 'CNAME', target: 'app.infra.test.' },
    })
    expect(parseRdata('MX', '10 mail.infra.test.')).toMatchObject({
      ok: true,
      data: { type: 'MX', priority: 10, exchange: 'mail.infra.test.' },
    })
    expect(parseRdata('SRV', '10 5 443 app.infra.test.')).toMatchObject({ ok: true })
    expect(parseRdata('CAA', '0 issue "letsencrypt.org"')).toMatchObject({
      ok: true,
      data: { type: 'CAA', flags: 0, tag: 'issue', value: 'letsencrypt.org' },
    })
  })

  it('parses quoted TXT from zone file style', () => {
    expect(parseTxtRdata('"environment=development"')).toBe('environment=development')
    expect(parseRdata('TXT', '"environment=development"')).toMatchObject({
      ok: true,
      data: { type: 'TXT', text: 'environment=development' },
    })
  })

  it('rejects malformed values', () => {
    expect(parseRdata('A', 'not-an-ip').ok).toBe(false)
    expect(parseRdata('MX', '10').ok).toBe(false)
    expect(parseRdata('SRV', '10 5').ok).toBe(false)
  })
})
