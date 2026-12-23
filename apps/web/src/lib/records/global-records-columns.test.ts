import { describe, expect, it, vi } from 'vitest'
import type { GlobalDnsRecord } from '@/lib/records/global-dns-record'
import { createGlobalRecordsColumns, globalRecordRowId } from '@/lib/records/global-records-columns'

const sample: GlobalDnsRecord = {
  class: 'IN',
  editable: true,
  id: 'rec-1',
  name: 'app.infra.test.',
  ttl: 300,
  type: 'A',
  value: '10.0.0.1',
  zoneName: 'infra.test.',
}

describe('globalRecordRowId', () => {
  it('scopes record id by zone fqdn', () => {
    expect(globalRecordRowId(sample)).toBe('infra.test.\0rec-1')
    expect(globalRecordRowId({ ...sample, id: 'rec-1', zoneName: 'other.test.' })).not.toBe(
      globalRecordRowId(sample),
    )
  })
})

describe('createGlobalRecordsColumns', () => {
  const actions = {
    copyName: vi.fn(),
    copyValue: vi.fn(),
  }

  it('defines seven columns including zone and actions', () => {
    const columns = createGlobalRecordsColumns(actions)
    expect(columns).toHaveLength(7)
    const ids = new Set(columns.map((col) => col.id))
    expect(ids).toContain('zone')
    expect(ids).toContain('access')
    expect(ids).toContain('actions')
  })

  it('uses access as the editable accessor id', () => {
    const columns = createGlobalRecordsColumns(actions)
    const access = columns.find((col) => col.id === 'access')
    expect(access).toBeDefined()
  })
})
