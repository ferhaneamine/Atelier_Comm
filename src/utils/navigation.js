import {
  BarChart3,
  BrainCircuit,
  LayoutDashboard,
  MapPinned,
  RadioTower,
  Rocket,
  Settings,
  Sigma,
  SlidersHorizontal,
} from 'lucide-react'

export const navGroups = [
  {
    label: 'Workspace',
    items: [
      { label: 'Command Center', path: '/command', icon: RadioTower },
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
  const item = navItems.find(
    (navItem) => navItem.path !== '/' && pathname.startsWith(navItem.path),
  )
  if (!item) {
    return { title: 'Page not found', section: 'Workspace', breadcrumb: '404' }
  }
  return {
    title: item.label,
    section: navGroups.find((group) => group.items.includes(item))?.label || 'Workspace',
    breadcrumb: item.label,
  }
}
