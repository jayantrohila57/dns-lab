import { describe, expect, it } from 'vitest'
import {
  probeTickColor,
  probeTickTooltip,
  probeTickValue,
} from '@/lib/overview/health-presentation'

describe('health presentation', () => {
  it('maps probe state to tick values', () => {
    expect(probeTickValue('pass')).toBe(1)
    expect(probeTickValue('fail')).toBe(0)
    expect(probeTickValue(undefined)).toBe(0)
  })

  it('maps probe state to colors', () => {
    expect(probeTickColor('pass')).toContain('emerald')
    expect(probeTickColor('fail')).toContain('red')
  })

  it('builds tooltips for missing and failing probes', () => {
    expect(probeTickTooltip('API', 'GET /health', undefined)).toMatch(/no response yet/)
    expect(
      probeTickTooltip('API', 'GET /health', { state: 'fail', message: 'down', status: 503 }),
    ).toMatch(/down/)
  })
})
