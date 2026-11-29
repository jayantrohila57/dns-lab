const OWNER_NAME_PATTERN = /^[a-zA-Z0-9_.*-]+$/

function normalizeZoneFqdn(zoneFqdn: string): string {
  const trimmed = zoneFqdn.trim()
  if (!trimmed) {
    return ''
  }
  return trimmed.endsWith('.') ? trimmed : `${trimmed}.`
}

function zoneSuffix(zoneFqdn: string): string {
  return zoneFqdn.replace(/\.$/, '')
}

/**
 * Resolve owner input to authoritative FQDN (trailing dot), mirroring API `makeRecord` name rules.
 */
export function resolveRecordOwnerFqdn(ownerInput: string, zoneFqdn: string): string | null {
  const zone = normalizeZoneFqdn(zoneFqdn)
  if (!zone) {
    return null
  }

  const trimmedInput = ownerInput.trim().toLowerCase()
  if (trimmedInput === '@') {
    return zone
  }
  if (!trimmedInput) {
    return null
  }
  if (trimmedInput === '*' || (trimmedInput.includes('*') && !trimmedInput.startsWith('*.'))) {
    return null
  }

  let name = trimmedInput

  const suffix = zoneSuffix(zone)
  if (!name.endsWith('.')) {
    if (name === suffix || name.endsWith(`.${suffix}`)) {
      name = `${name}.`
    } else {
      name = `${name}.${zone}`
    }
  }

  if (!OWNER_NAME_PATTERN.test(name)) {
    return null
  }

  if (name.includes('*')) {
    const validWildcard = name.startsWith('*.') && name.indexOf('*', 1) === -1
    if (!validWildcard) {
      return null
    }
  }

  if (!isOwnerInsideZone(name, zone)) {
    return null
  }

  return name
}

/** FQDN preview for form UI (same resolution as API). */
export function previewOwnerFqdn(ownerInput: string, zoneFqdn: string): string | null {
  return resolveRecordOwnerFqdn(ownerInput, zoneFqdn)
}

export function isOwnerInsideZone(ownerFqdn: string, zoneFqdn: string): boolean {
  const owner = normalizeZoneFqdn(ownerFqdn)
  const zone = normalizeZoneFqdn(zoneFqdn)
  if (!owner || !zone || owner === zone) {
    return Boolean(owner && zone)
  }
  return owner.endsWith(`.${zone}`)
}

/** Validate owner label before submit (non-empty input). */
export function validateOwnerNameInput(ownerInput: string, zoneFqdn: string): string | null {
  const trimmed = ownerInput.trim()
  if (!trimmed) {
    return 'Record name is required'
  }
  if (resolveRecordOwnerFqdn(trimmed, zoneFqdn) === null) {
    return 'Enter a valid relative, apex (@), wildcard (*.label), or absolute name inside the zone'
  }
  return null
}

/** Owner name to send in the write API body (pass-through; API accepts relative, @, or FQDN). */
export function ownerNameForApiPayload(ownerInput: string): string {
  return ownerInput.trim()
}
