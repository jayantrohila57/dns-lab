import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api/errors'
import {
  buildRevisionHeader,
  isStaleRevisionError,
  isValidRevisionHash,
  requiresZoneRefreshAfterWriteError,
} from '@/lib/records/revision'

const SAMPLE_REVISION = 'a'.repeat(64)

describe('revision headers', () => {
  it('wraps revision in quoted If-Match format', () => {
    expect(buildRevisionHeader(SAMPLE_REVISION)).toBe(`"${SAMPLE_REVISION}"`)
    expect(isValidRevisionHash(SAMPLE_REVISION)).toBe(true)
    expect(() => buildRevisionHeader('short')).toThrow(/invalid/i)
  })

  it('detects stale revision and refresh-required errors', () => {
    expect(isStaleRevisionError(new ApiError(412, 'Zone changed; reload and retry'))).toBe(true)
    expect(isStaleRevisionError(new ApiError(409, 'conflict'))).toBe(false)
    expect(
      requiresZoneRefreshAfterWriteError(new ApiError(428, 'If-Match revision required')),
    ).toBe(true)
    expect(requiresZoneRefreshAfterWriteError(new ApiError(412, 'stale'))).toBe(true)
    expect(requiresZoneRefreshAfterWriteError(new ApiError(400, 'bad'))).toBe(false)
  })
})
