import { describe, expect, it } from 'vitest'
import type { ZoneView } from '@/lib/api/schemas'
import {
  computeAddressComposition,
  extractZoneDetailMetadata,
  filterNameserverRecords,
  findZoneSoaRecord,
  previewZoneRecords,
  zonePermissionCounts,
} from '@/lib/zones/zone-detail'

const sampleView: ZoneView = {
  name: 'infra.test.',
  serial: 8,
  revision: 'abc123def456',
  record_count: 5,
  records: [
    {
      class: 'IN',
      id: '1',
      name: 'infra.test.',
      type: 'SOA',
      ttl: 60,
      value: 'ns1.infra.test. admin.infra.test. 8 3600 600 86400 60',
      editable: false,
    },
    {
      class: 'IN',
      id: '2',
      name: 'infra.test.',
      type: 'NS',
      ttl: 60,
      value: 'ns1.infra.test.',
      editable: false,
    },
    {
      class: 'IN',
      id: '3',
      name: 'app.infra.test.',
      type: 'A',
      ttl: 60,
      value: '127.0.0.1',
      editable: true,
    },
    {
      class: 'IN',
      id: '4',
      name: 'app.infra.test.',
      type: 'AAAA',
      ttl: 60,
      value: '::1',
      editable: true,
    },
    {
      class: 'IN',
      id: '5',
      name: 'mail.infra.test.',
      type: 'MX',
      ttl: 60,
      value: '10 mail.infra.test.',
      editable: true,
    },
  ],
}

describe('zone detail domain', () => {
  it('finds apex SOA', () => {
    expect(findZoneSoaRecord(sampleView.records, 'infra.test.')?.type).toBe('SOA')
  })

  it('extracts metadata with SOA fields', () => {
    const meta = extractZoneDetailMetadata(sampleView)
    expect(meta.kind).toBe('forward')
    expect(meta.primaryNs).toBe('ns1.infra.test.')
    expect(meta.soa?.refresh).toBe(3600)
  })

  it('computes address composition', () => {
    expect(computeAddressComposition(sampleView.records)).toEqual({
      address: 2,
      other: 3,
      total: 5,
    })
  })

  it('filters NS records', () => {
    expect(filterNameserverRecords(sampleView.records)).toHaveLength(1)
  })

  it('limits preview rows', () => {
    expect(previewZoneRecords(sampleView.records, 3)).toHaveLength(3)
  })

  it('counts editable vs protected', () => {
    expect(zonePermissionCounts(sampleView.records)).toEqual({ editable: 3, protected: 2 })
  })

  it('handles missing SOA', () => {
    const broken: ZoneView = {
      ...sampleView,
      records: sampleView.records.filter((r) => r.type !== 'SOA'),
    }
    const meta = extractZoneDetailMetadata(broken)
    expect(meta.soa).toBeNull()
    expect(meta.primaryNs).toBeNull()
  })
})
