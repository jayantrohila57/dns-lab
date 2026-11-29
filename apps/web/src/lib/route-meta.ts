export type AppRouteMeta = {
  title: string
  description: string
  /** Static breadcrumb label; defaults to `title` when omitted. */
  breadcrumb?: string
  /** Use a URL param as the breadcrumb label and page title suffix. */
  breadcrumbParam?: 'zone'
}

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    meta?: AppRouteMeta
  }
}

export const pageMeta = {
  overview: {
    title: 'Overview',
    description: 'High-level status and shortcuts for your DNS lab environment.',
  },
  zones: {
    title: 'DNS Zones',
    description: 'Browse and manage authoritative zones served by the lab resolver.',
  },
  zoneDetail: {
    title: 'Zone',
    description: 'View configuration and metadata for a single DNS zone.',
    breadcrumbParam: 'zone',
  } satisfies AppRouteMeta,
  zoneRecords: {
    title: 'Zone records',
    description: 'Inspect and edit resource records for the selected zone.',
    breadcrumb: 'Records',
  },
  records: {
    title: 'DNS Records',
    description: 'Search and manage records across all configured zones.',
  },
  lookup: {
    title: 'DNS Lookup',
    description: 'Run ad hoc queries against the lab resolver.',
  },
  diagnostics: {
    title: 'Diagnostics',
    description: 'Health checks, traces, and troubleshooting utilities.',
  },
  settings: {
    title: 'Settings',
    description: 'Application preferences and integration endpoints.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you requested does not exist or was moved.',
  },
} as const
