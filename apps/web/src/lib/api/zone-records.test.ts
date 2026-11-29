import { afterEach, describe, expect, it, vi } from 'vitest'
import { createZoneRecord } from '@/lib/api/zone-records'

const REVISION = 'b'.repeat(64)

describe('zone record API client', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends If-Match and write body only on create', async () => {
    const zoneView = {
      name: 'infra.test.',
      serial: 9,
      revision: 'c'.repeat(64),
      record_count: 1,
      records: [
        {
          class: 'IN',
          editable: true,
          id: 'id-1',
          name: 'temp.infra.test.',
          ttl: 60,
          type: 'A',
          value: '127.0.0.1',
        },
      ],
    }

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(zoneView), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await createZoneRecord('infra.test.', REVISION, {
      name: 'temp',
      type: 'A',
      ttl: 60,
      value: '127.0.0.1',
    })

    expect(result.revision).toBe(zoneView.revision)
    expect(fetchMock).toHaveBeenCalledOnce()
    const [path, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(path).toBe('/api/dns/zones/infra.test/records')
    expect(init.method).toBe('POST')
    expect(init.headers).toMatchObject({
      'Content-Type': 'application/json',
      'If-Match': `"${REVISION}"`,
    })
    expect(JSON.parse(String(init.body))).toEqual({
      name: 'temp',
      type: 'A',
      ttl: 60,
      value: '127.0.0.1',
    })
  })
})
