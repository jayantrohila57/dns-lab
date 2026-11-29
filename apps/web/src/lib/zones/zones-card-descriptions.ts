/** Short one-line subtitles for the zones list page cards. */
export const zonesCardDescriptions = {
  total: 'Forward vs reverse split across all zones.',
  forward: 'Forward zone count and record volume.',
  reverse: 'Reverse zone count and record volume.',
  table: 'Serials, record counts, and zone actions.',
  empty: 'Derived from the zone list API.',
} as const

export const zoneDetailCardDescriptions = {
  totalRecords: 'Resource records in this zone file.',
  serial: 'Current SOA serial from the authoritative zone.',
  permissions: 'Editable vs protected records in this zone.',
  composition: 'Address (A/AAAA) vs all other record types.',
  config: 'Summary metadata from the zone API.',
  soa: 'Start of Authority — read-only on the server.',
  recordTypes: 'Share of each record type in this zone.',
  nameservers: 'NS records delegating nameservers for this zone.',
  preview: 'First five records; open Records for the full set.',
} as const
