import {
  BarChart3,
  BrainCircuit,
  LayoutDashboard,
  MapPinned,
  Rocket,
  Settings,
  Sigma,
  SlidersHorizontal,
} from 'lucide-react'

export const navGroups = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard },
      { label: 'Network Areas', path: '/areas', icon: MapPinned },
      { label: 'Optimization', path: '/optimization', icon: SlidersHorizontal },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { label: 'MOA Algorithm', path: '/moa', icon: BrainCircuit },
      { label: 'Deployment Results', path: '/results', icon: Rocket },
      { label: 'Analytics & Reports', path: '/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Reference',
    items: [
      { label: 'Mathematical Model', path: '/model', icon: Sigma },
      { label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
]

export const navItems = navGroups.flatMap((group) => group.items)

export function getPageMeta(pathname) {
  if (pathname === '/') {
    return { title: 'Dashboard', section: 'Workspace', breadcrumb: 'Network Overview' }
  }
  const item = navItems.find((navItem) => pathname.startsWith(navItem.path))
  return {
    title: item?.label || 'Dashboard',
    section: navGroups.find((group) => group.items.includes(item))?.label || 'Workspace',
    breadcrumb: item?.label || 'Dashboard',
  }
}
