export const zoneRecordsCardDescriptions = {
  table: 'Search, filter, copy, and edit zone records.',
} as const

export const recordsCardDescriptions = {
  total: 'Resource records across all authoritative zones.',
  editable: 'Records that can be changed from the UI.',
  protected: 'SOA, NS, and other protected records.',
  table: 'Search records across all configured zones.',
  empty: 'Record counts appear when zones return data.',
} as const

export const globalRecordsCardDescriptions = {
  table:
    'Search and browse DNS records across all authoritative zones. Edit opens the zone records page.',
} as const
