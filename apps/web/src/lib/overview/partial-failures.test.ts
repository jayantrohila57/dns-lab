import { describe, expect, it } from 'vitest'
import {
  recordsDataLoading,
  recordsDataPartial,
  recordsDataUnavailable,
} from '@/lib/overview/partial-failures'

describe('partial failures', () => {
  it('marks records unavailable when zones fail', () => {
    expect(recordsDataUnavailable(true, 2, [])).toBe(true)
  })

  it('marks unavailable when every records query fails', () => {
    const snaps = [
      { isError: true, isPending: false, isSuccess: false },
      { isError: true, isPending: false, isSuccess: false },
    ]
    expect(recordsDataUnavailable(false, 2, snaps)).toBe(true)
  })

  it('detects partial record loads', () => {
    const snaps = [
      { isError: false, isPending: false, isSuccess: true },
      { isError: true, isPending: false, isSuccess: false },
    ]
    expect(recordsDataPartial(snaps)).toBe(true)
  })

  it('marks records loading while queries are pending', () => {
    const snaps = [
      { isError: false, isPending: true, isSuccess: false },
      { isError: false, isPending: false, isSuccess: true },
    ]
    expect(recordsDataLoading(false, 2, snaps)).toBe(true)
  })

  it('is not loading when zone list is empty', () => {
    expect(recordsDataLoading(false, 0, [])).toBe(false)
  })
})
