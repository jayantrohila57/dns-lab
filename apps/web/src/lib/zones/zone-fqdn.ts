/** Authoritative zone FQDN (trailing dot) from a route or list name segment. */
export function zoneFqdnFromRouteParam(param: string): string {
  const decoded = decodeURIComponent(param.trim())
  if (!decoded) {
    return ''
  }
  return decoded.endsWith('.') ? decoded : `${decoded}.`
}

/** Route param (no trailing dot) from an authoritative zone name. */
export function zoneParamFromFqdn(fqdn: string): string {
  return fqdn.replace(/\.$/, '')
}
