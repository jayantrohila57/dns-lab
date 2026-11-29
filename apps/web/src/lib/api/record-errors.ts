import { type ApiError, isApiError } from '@/lib/api/errors'

export type ZoneRecordWriteErrorAction =
  | 'show_validation'
  | 'refresh_zone'
  | 'show_conflict'
  | 'stale_revision'
  | 'missing_revision'
  | 'show_server_error'
  | 'show_rollback'
  | 'show_unavailable'
  | 'show_unknown'

export type MappedZoneRecordWriteError = {
  status: number
  message: string
  action: ZoneRecordWriteErrorAction
  /** When true, retain form input and refetch zone before retry. */
  retainForm: boolean
  /** When true, invalidate zone records (and related) queries. */
  shouldRefreshZone: boolean
}

export function mapZoneRecordWriteError(error: unknown): MappedZoneRecordWriteError {
  if (!isApiError(error)) {
    return {
      status: 0,
      message: error instanceof Error ? error.message : 'Network error',
      action: 'show_unknown',
      retainForm: true,
      shouldRefreshZone: true,
    }
  }

  const { status, message } = error

  switch (status) {
    case 400:
      return {
        status,
        message,
        action: 'show_validation',
        retainForm: true,
        shouldRefreshZone: false,
      }
    case 404:
      return {
        status,
        message,
        action: 'refresh_zone',
        retainForm: false,
        shouldRefreshZone: true,
      }
    case 409:
      return {
        status,
        message,
        action: 'show_conflict',
        retainForm: true,
        shouldRefreshZone: false,
      }
    case 412:
      return {
        status,
        message: message || 'Zone changed; reload and retry',
        action: 'stale_revision',
        retainForm: true,
        shouldRefreshZone: true,
      }
    case 428:
      return {
        status,
        message: message || 'If-Match revision required',
        action: 'missing_revision',
        retainForm: true,
        shouldRefreshZone: true,
      }
    case 500:
      return {
        status,
        message: message || 'Zone operation failed',
        action: 'show_server_error',
        retainForm: true,
        shouldRefreshZone: true,
      }
    case 502:
      return {
        status,
        message: message || 'Change failed; previous records restored and verified',
        action: 'show_rollback',
        retainForm: true,
        shouldRefreshZone: true,
      }
    case 503:
      return {
        status,
        message,
        action: 'show_unavailable',
        retainForm: true,
        shouldRefreshZone: true,
      }
    default:
      return {
        status,
        message,
        action: 'show_unknown',
        retainForm: true,
        shouldRefreshZone: true,
      }
  }
}

export function formatZoneRecordWriteError(error: unknown): string {
  const mapped = mapZoneRecordWriteError(error)
  if (mapped.status > 0) {
    return `${mapped.message} (HTTP ${mapped.status})`
  }
  return mapped.message
}

export function isZoneRecordStaleRevision(error: unknown): boolean {
  return isApiError(error) && error.status === 412
}

export function isZoneRecordMissingRevision(error: unknown): boolean {
  return isApiError(error) && error.status === 428
}

export function shouldAssumeWriteOutcomeUncertain(error: unknown): boolean {
  if (error instanceof TypeError) {
    return true
  }
  if (!isApiError(error)) {
    return true
  }
  return error.status === 502 || error.status === 503 || error.status >= 500
}

export function toApiError(error: unknown): ApiError | null {
  return isApiError(error) ? error : null
}
