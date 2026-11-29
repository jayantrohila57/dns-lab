export const queryKeys = {
  apiHealth: ['overview', 'api-health'] as const,
  dnsHealth: ['overview', 'dns-health'] as const,
  dnsReady: ['overview', 'dns-ready'] as const,
  zones: ['overview', 'zones'] as const,
  zoneRecords: (zoneName: string) => ['overview', 'zone-records', zoneName] as const,
  overviewRoot: ['overview'] as const,
}
