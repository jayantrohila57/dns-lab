import { isApiError } from '@/lib/api/errors'

const REVISION_HEX_LENGTH = 64

/** Build `If-Match` header value: quoted SHA-256 zone revision from GET/write responses. */
export function buildRevisionHeader(revision: string): string {
  const trimmed = revision.trim()
  if (!/^[a-f0-9]{64}$/i.test(trimmed)) {
    throw new Error('Invalid zone revision hash')
  }
  return `"${trimmed.toLowerCase()}"`
}

/** True when the server rejected the revision (412 Precondition Failed). */
export function isStaleRevisionError(error: unknown): boolean {
  return isApiError(error) && error.status === 412
}

/** Errors that require refetching zone state before another write attempt. */
export function requiresZoneRefreshAfterWriteError(error: unknown): boolean {
  return isApiError(error) && (error.status === 404 || error.status === 412 || error.status === 428)
}

export function isValidRevisionHash(revision: string): boolean {
  return new RegExp(`^[a-f0-9]{${REVISION_HEX_LENGTH}}$`, 'i').test(revision.trim())
}
