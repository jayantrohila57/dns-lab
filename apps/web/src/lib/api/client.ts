import type { ZodType } from 'zod'
import { ApiError } from '@/lib/api/errors'
import { apiErrorSchema } from '@/lib/api/schemas'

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

export async function fetchApi<T>(
  path: string,
  schema: ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
    signal: init?.signal,
  })

  const body = await readJson(response)

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(body)
    throw new ApiError(
      response.status,
      parsed.success ? parsed.data.error : `Request failed (${response.status})`,
    )
  }

  const result = schema.safeParse(body)
  if (!result.success) {
    throw new ApiError(response.status, 'Response did not match expected schema')
  }

  return result.data
}

/** API zone segment (no trailing dot), e.g. `infra.test`. */
export function toZonePathParam(zoneName: string): string {
  return encodeURIComponent(zoneName.replace(/\.$/, ''))
}

export function zoneRecordsPath(zoneName: string): string {
  return `/api/dns/zones/${toZonePathParam(zoneName)}/records`
}
