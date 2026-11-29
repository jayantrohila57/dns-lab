import { describe, expect, it } from 'vitest'
import {
  previewOwnerFqdn,
  resolveRecordOwnerFqdn,
  validateOwnerNameInput,
} from '@/lib/records/names'

const ZONE = 'infra.test.'

describe('record owner resolution', () => {
  it('resolves apex, relative, wildcard, and absolute names', () => {
    expect(resolveRecordOwnerFqdn('@', ZONE)).toBe('infra.test.')
    expect(resolveRecordOwnerFqdn('grafana', ZONE)).toBe('grafana.infra.test.')
    expect(resolveRecordOwnerFqdn('*.infra.test', ZONE)).toBe('*.infra.test.')
    expect(resolveRecordOwnerFqdn('app.infra.test.', ZONE)).toBe('app.infra.test.')
    expect(previewOwnerFqdn('grafana', ZONE)).toBe('grafana.infra.test.')
  })

  it('rejects invalid wildcards and empty input', () => {
    expect(resolveRecordOwnerFqdn('', ZONE)).toBeNull()
    expect(resolveRecordOwnerFqdn('*', ZONE)).toBeNull()
    expect(resolveRecordOwnerFqdn('**', ZONE)).toBeNull()
    expect(validateOwnerNameInput('', ZONE)).toMatch(/required/i)
  })
})
