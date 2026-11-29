import { fetchApi, toZonePathParam, zoneRecordsPath } from '@/lib/api/client'
import type { ZoneRecordWriteBody, ZoneView } from '@/lib/api/schemas'
import { zoneRecordWriteBodySchema, zoneViewSchema } from '@/lib/api/schemas'
import { buildRevisionHeader } from '@/lib/records/revision'

function zoneRecordMutationPath(zoneName: string, recordId: string): string {
  const base = zoneRecordsPath(zoneName)
  return `${base}/${encodeURIComponent(recordId)}`
}

function jsonHeaders(revision: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'If-Match': buildRevisionHeader(revision),
  }
}

function parseWriteBody(body: ZoneRecordWriteBody): ZoneRecordWriteBody {
  return zoneRecordWriteBodySchema.parse(body)
}

export async function createZoneRecord(
  zoneName: string,
  revision: string,
  body: ZoneRecordWriteBody,
  signal?: AbortSignal,
): Promise<ZoneView> {
  const payload = parseWriteBody(body)
  return fetchApi(zoneRecordsPath(zoneName), zoneViewSchema, {
    method: 'POST',
    headers: jsonHeaders(revision),
    body: JSON.stringify(payload),
    signal,
  })
}

export async function updateZoneRecord(
  zoneName: string,
  recordId: string,
  revision: string,
  body: ZoneRecordWriteBody,
  signal?: AbortSignal,
): Promise<ZoneView> {
  const payload = parseWriteBody(body)
  return fetchApi(zoneRecordMutationPath(zoneName, recordId), zoneViewSchema, {
    method: 'PUT',
    headers: jsonHeaders(revision),
    body: JSON.stringify(payload),
    signal,
  })
}

export async function deleteZoneRecord(
  zoneName: string,
  recordId: string,
  revision: string,
  signal?: AbortSignal,
): Promise<ZoneView> {
  return fetchApi(zoneRecordMutationPath(zoneName, recordId), zoneViewSchema, {
    method: 'DELETE',
    headers: {
      'If-Match': buildRevisionHeader(revision),
    },
    signal,
  })
}

/** Path segment for zone-scoped record routes (re-export for UI deep links). */
export { toZonePathParam, zoneRecordsPath }
