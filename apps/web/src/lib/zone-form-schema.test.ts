import { describe, expect, it } from 'vitest'
import { zoneFormSchema } from '@/lib/zone-form-schema'

describe('zoneFormSchema', () => {
  it('accepts a valid relative zone name', () => {
    expect(zoneFormSchema.safeParse({ name: 'lab.example' }).success).toBe(true)
  })

  it('rejects empty names after trim', () => {
    const result = zoneFormSchema.safeParse({ name: '   ' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid characters', () => {
    const result = zoneFormSchema.safeParse({ name: 'bad zone!' })
    expect(result.success).toBe(false)
  })
})
