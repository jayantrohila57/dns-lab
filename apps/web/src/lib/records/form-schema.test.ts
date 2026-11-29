import { describe, expect, it } from 'vitest'
import {
  createDefaultRecordFormValues,
  formValuesFromZoneRecord,
  relativeOwnerDisplayName,
  validateZoneRecordForm,
} from '@/lib/records/form-schema'

const ZONE = 'infra.test.'

describe('zone record form validation', () => {
  it('allows TTL zero', () => {
    const values = {
      ...createDefaultRecordFormValues('A'),
      ownerName: 'app',
      ttl: 0,
      ipv4: '127.0.0.1',
    }
    const result = validateZoneRecordForm(values, ZONE)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.body.ttl).toBe(0)
    }
  })

  it('builds API payload with relative owner and serialized RDATA', () => {
    const values = {
      ...createDefaultRecordFormValues('MX'),
      ownerName: 'mail',
      ttl: 60,
      priority: 10,
      exchange: 'smtp.infra.test',
    }
    const result = validateZoneRecordForm(values, ZONE)
    expect(result).toMatchObject({
      success: true,
      body: {
        name: 'mail',
        type: 'MX',
        ttl: 60,
        value: '10 smtp.infra.test.',
      },
    })
  })

  it('surfaces field errors for invalid IPv4', () => {
    const values = {
      ...createDefaultRecordFormValues('A'),
      ownerName: 'bad',
      ipv4: '999.1.1.1',
    }
    const result = validateZoneRecordForm(values, ZONE)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors.ipv4).toBeTruthy()
    }
  })
})

describe('formValuesFromZoneRecord', () => {
  it('parses editable records into form values', () => {
    const parsed = formValuesFromZoneRecord(
      {
        name: 'app.infra.test.',
        type: 'A',
        ttl: 60,
        value: '127.0.0.1',
        editable: true,
      },
      ZONE,
    )
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.values.ownerName).toBe('app')
      expect(parsed.values.ipv4).toBe('127.0.0.1')
    }
  })

  it('rejects protected records', () => {
    const parsed = formValuesFromZoneRecord(
      {
        name: 'infra.test.',
        type: 'NS',
        ttl: 60,
        value: 'ns1.infra.test.',
        editable: false,
      },
      ZONE,
    )
    expect(parsed.ok).toBe(false)
  })

  it('maps apex to @ for display', () => {
    expect(relativeOwnerDisplayName('infra.test.', ZONE)).toBe('@')
  })
})
