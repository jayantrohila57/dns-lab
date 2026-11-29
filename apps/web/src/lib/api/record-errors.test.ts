import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api/errors'
import { mapZoneRecordWriteError, shouldAssumeWriteOutcomeUncertain } from '@/lib/api/record-errors'

describe('mapZoneRecordWriteError', () => {
  it.each([
    [400, 'show_validation', false],
    [404, 'refresh_zone', true],
    [409, 'show_conflict', false],
    [412, 'stale_revision', true],
    [428, 'missing_revision', true],
    [500, 'show_server_error', true],
    [502, 'show_rollback', true],
    [503, 'show_unavailable', true],
  ] as const)('maps HTTP %i to %s', (status, action, shouldRefreshZone) => {
    const mapped = mapZoneRecordWriteError(new ApiError(status, `msg-${status}`))
    expect(mapped.action).toBe(action)
    expect(mapped.shouldRefreshZone).toBe(shouldRefreshZone)
    expect(mapped.message).toBe(`msg-${status}`)
  })

  it('flags uncertain outcomes for network and rollback errors', () => {
    expect(shouldAssumeWriteOutcomeUncertain(new TypeError('fetch failed'))).toBe(true)
    expect(shouldAssumeWriteOutcomeUncertain(new ApiError(502, 'rolled back'))).toBe(true)
    expect(shouldAssumeWriteOutcomeUncertain(new ApiError(400, 'bad'))).toBe(false)
  })
})
