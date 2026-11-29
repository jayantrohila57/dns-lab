import {
  Activity,
  Globe,
  LayoutDashboard,
  ListTree,
  type LucideIcon,
  Search,
  Settings,
} from 'lucide-react'

export type SidebarNavItem = {
  id: string
  label: string
  to: '/' | '/zones' | '/records' | '/lookup' | '/diagnostics' | '/settings'
  icon: LucideIcon
}

export const sidebarNavItems: SidebarNavItem[] = [
  { id: 'overview', label: 'Overview', to: '/', icon: LayoutDashboard },
  { id: 'zones', label: 'DNS Zones', to: '/zones', icon: Globe },
  { id: 'records', label: 'DNS Records', to: '/records', icon: ListTree },
  { id: 'lookup', label: 'DNS Lookup', to: '/lookup', icon: Search },
  { id: 'diagnostics', label: 'Diagnostics', to: '/diagnostics', icon: Activity },
  { id: 'settings', label: 'Settings', to: '/settings', icon: Settings },
]

/** True when the nav item should appear active (includes nested zone routes under `/zones`). */
export function isSidebarNavActive(pathname: string, to: SidebarNavItem['to']): boolean {
  if (to === '/') {
    return pathname === '/'
  }
  return pathname === to || pathname.startsWith(`${to}/`)
}
