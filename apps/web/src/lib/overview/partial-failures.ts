export type QuerySnapshot = {
  isError: boolean
  isSuccess: boolean
  isPending: boolean
}

export function countFailedQueries(queries: QuerySnapshot[]): number {
  return queries.filter((q) => q.isError).length
}

export function countSuccessfulQueries(queries: QuerySnapshot[]): number {
  return queries.filter((q) => q.isSuccess).length
}

/** Records aggregation is unavailable when zones list failed or every per-zone records query failed. */
export function recordsDataUnavailable(
  zonesFailed: boolean,
  zoneCount: number,
  recordQueries: QuerySnapshot[],
): boolean {
  if (zonesFailed) {
    return true
  }
  if (zoneCount === 0) {
    return false
  }
  const success = countSuccessfulQueries(recordQueries)
  return success === 0 && countFailedQueries(recordQueries) > 0
}

export function recordsDataPartial(recordQueries: QuerySnapshot[]): boolean {
  const failed = countFailedQueries(recordQueries)
  const success = countSuccessfulQueries(recordQueries)
  return failed > 0 && success > 0
}
