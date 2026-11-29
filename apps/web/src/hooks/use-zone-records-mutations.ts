import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { queryKeys } from '@/lib/api/query-keys'
import { type MappedZoneRecordWriteError, mapZoneRecordWriteError } from '@/lib/api/record-errors'
import type { ZoneRecordWriteBody, ZoneView } from '@/lib/api/schemas'
import { createZoneRecord, deleteZoneRecord, updateZoneRecord } from '@/lib/api/zone-records'

export type ZoneRecordMutationVariables =
  | { kind: 'create'; revision: string; body: ZoneRecordWriteBody }
  | { kind: 'update'; recordId: string; revision: string; body: ZoneRecordWriteBody }
  | { kind: 'delete'; recordId: string; revision: string }

function syncZoneCaches(
  queryClient: ReturnType<typeof useQueryClient>,
  zoneName: string,
  view: ZoneView,
) {
  queryClient.setQueryData(queryKeys.zoneRecords(zoneName), view)
  void queryClient.invalidateQueries({ queryKey: queryKeys.zones })
  void queryClient.invalidateQueries({ queryKey: queryKeys.overviewRoot })
}

export function useZoneRecordsMutations(zoneName: string) {
  const queryClient = useQueryClient()

  const onSuccess = useCallback(
    (view: ZoneView) => {
      syncZoneCaches(queryClient, zoneName, view)
    },
    [queryClient, zoneName],
  )

  const createMutation = useMutation({
    mutationFn: ({ revision, body }: { revision: string; body: ZoneRecordWriteBody }) =>
      createZoneRecord(zoneName, revision, body),
    retry: false,
    onSuccess,
  })

  const updateMutation = useMutation({
    mutationFn: ({
      recordId,
      revision,
      body,
    }: {
      recordId: string
      revision: string
      body: ZoneRecordWriteBody
    }) => updateZoneRecord(zoneName, recordId, revision, body),
    retry: false,
    onSuccess,
  })

  const deleteMutation = useMutation({
    mutationFn: ({ recordId, revision }: { recordId: string; revision: string }) =>
      deleteZoneRecord(zoneName, recordId, revision),
    retry: false,
    onSuccess,
  })

  const runMutation = useCallback(
    async (variables: ZoneRecordMutationVariables) => {
      switch (variables.kind) {
        case 'create':
          return createMutation.mutateAsync({
            revision: variables.revision,
            body: variables.body,
          })
        case 'update':
          return updateMutation.mutateAsync({
            recordId: variables.recordId,
            revision: variables.revision,
            body: variables.body,
          })
        case 'delete':
          return deleteMutation.mutateAsync({
            recordId: variables.recordId,
            revision: variables.revision,
          })
      }
    },
    [createMutation, deleteMutation, updateMutation],
  )

  const mapError = useCallback((error: unknown): MappedZoneRecordWriteError => {
    return mapZoneRecordWriteError(error)
  }, [])

  const isPending = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending

  const error = createMutation.error ?? updateMutation.error ?? deleteMutation.error ?? null

  return {
    createMutation,
    updateMutation,
    deleteMutation,
    runMutation,
    mapError,
    isPending,
    error,
    reset: () => {
      createMutation.reset()
      updateMutation.reset()
      deleteMutation.reset()
    },
  }
}

export type UseZoneRecordsMutationsResult = ReturnType<typeof useZoneRecordsMutations>
