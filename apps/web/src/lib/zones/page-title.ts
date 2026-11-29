import { zoneFqdnFromRouteParam } from '@/lib/zones/zone-fqdn'

/** Page title for routes scoped to a zone, e.g. `Zone - infra.test.` */
export function zoneScopedPageTitle(sectionTitle: string, zoneRouteParamOrFqdn: string): string {
  const fqdn = zoneRouteParamOrFqdn.includes('.')
    ? zoneRouteParamOrFqdn.endsWith('.')
      ? zoneRouteParamOrFqdn
      : `${zoneRouteParamOrFqdn}.`
    : zoneFqdnFromRouteParam(zoneRouteParamOrFqdn)
  return `${sectionTitle} - ${fqdn}`
}
