import { describe, expect, it } from 'vitest'
import {
  apiHealthSchema,
  corednsProbeSchema,
  zoneListSchema,
  zoneViewSchema,
} from '@/lib/api/schemas'

describe('api schemas', () => {
  it('parses API health', () => {
    expect(apiHealthSchema.parse({ status: 'ok' })).toEqual({ status: 'ok' })
  })

  it('parses CoreDNS probe', () => {
    expect(corednsProbeSchema.parse({ service: 'coredns', status: 'healthy' })).toMatchObject({
      service: 'coredns',
    })
  })

  it('parses zone list', () => {
    const data = [{ name: 'infra.test.', record_count: 3, revision: 'abc', serial: 1 }]
    expect(zoneListSchema.parse(data)).toHaveLength(1)
  })

  it('parses zone view with editable flag', () => {
    const data = {
      name: 'infra.test.',
      record_count: 1,
      revision: 'abc',
      serial: 1,
      records: [
        {
          class: 'IN',
          editable: true,
          id: '1',
          name: 'www',
          ttl: 300,
          type: 'A',
          value: '1.2.3.4',
        },
      ],
    }
    const parsed = zoneViewSchema.parse(data)
    expect(parsed.records[0]?.editable).toBe(true)
    expect(parsed.records[0]?.class).toBe('IN')
  })
})
