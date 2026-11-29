import { ApiError } from '@/lib/api/errors'
import { apiErrorSchema, apiHealthSchema, corednsProbeSchema } from '@/lib/api/schemas'
import type { ApiProbeResult, CorednsProbeResult } from '@/lib/overview/health'

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) {
    return null
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new ApiError(response.status, 'Invalid JSON response')
  }
}

export async function probeApiHealth(signal?: AbortSignal): Promise<ApiProbeResult> {
  const response = await fetch('/health', { signal, headers: { Accept: 'application/json' } })
  const body = await readJson(response)
  if (response.ok) {
    const data = apiHealthSchema.parse(body)
    return { state: 'pass', data }
  }
  const err = apiErrorSchema.safeParse(body)
  return {
    state: 'fail',
    status: response.status,
    message: err.success ? err.data.error : `HTTP ${response.status}`,
  }
}

export async function probeCoredns(
  path: '/api/dns/health' | '/api/dns/ready',
  signal?: AbortSignal,
): Promise<CorednsProbeResult> {
  const response = await fetch(path, { signal, headers: { Accept: 'application/json' } })
  const body = await readJson(response)
  if (response.ok) {
    const data = corednsProbeSchema.parse(body)
    return { state: 'pass', data }
  }
  const err = apiErrorSchema.safeParse(body)
  return {
    state: 'fail',
    status: response.status,
    message: err.success ? err.data.error : `HTTP ${response.status}`,
  }
}

export const probeDnsHealth = (signal?: AbortSignal) => probeCoredns('/api/dns/health', signal)

export const probeDnsReady = (signal?: AbortSignal) => probeCoredns('/api/dns/ready', signal)
