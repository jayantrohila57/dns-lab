/** Strip the trailing dot from an authoritative zone name for route params. */
export function zoneRouteParam(zoneName: string): string {
  return zoneName.replace(/\.$/, '')
}
