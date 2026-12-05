import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  LogOut,
  MapPin,
  Menu,
  Search,
  Settings,
  UserRound,
  X,
} from 'lucide-react'
import { navItems, getPageMeta } from '../../utils/navigation'
import { notifications as seedNotifications } from '../../data/mockData'
import { useApp } from '../../context/AppContext'
import { classNames } from '../../utils/formatters'
import Avatar from '../ui/Avatar'

function GlobalSearch({ areas, onNavigate, compact = false }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const wrapperRef = useRef(null)

  const pageMatches = useMemo(() => {
    if (!query.trim()) return navItems.slice(0, 5)
    const term = query.toLowerCase()
    return navItems.filter(
      (item) =>
        item.label.toLowerCase().includes(term) ||
        item.path.toLowerCase().includes(term),
    )
  }, [query])

  const areaMatches = useMemo(() => {
    if (!query.trim()) return []
    const term = query.toLowerCase()
    return (areas || [])
      .filter(
        (area) =>
          area.name.toLowerCase().includes(term) ||
          area.city.toLowerCase().includes(term) ||
          area.id.toLowerCase().includes(term),
      )
      .slice(0, 4)
  }, [areas, query])

  const flatResults = [
    ...pageMatches.map((item) => ({ type: 'page', ...item })),
    ...areaMatches.map((area) => ({ type: 'area', ...area })),
  ]

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
      if (event.key === 'Escape') {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    const handler = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const selectResult = (result) => {
    if (!result) return
    onNavigate(result.type === 'area' ? `/areas?focus=${result.id}` : result.path)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, flatResults.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && flatResults[activeIndex]) {
      event.preventDefault()
      selectResult(flatResults[activeIndex])
    }
  }

  return (
    <div ref={wrapperRef} className={classNames('relative', compact ? 'w-full' : 'w-[300px] xl:w-[360px]')}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search areas, pages, runs…"
        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-16 text-[12.5px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
        aria-label="Global search"
      />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-400 sm:flex">
        <Command className="h-2.5 w-2.5" /> K
      </kbd>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float animate-fade-in">
          <div className="border-b border-slate-100 px-3 py-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {query ? 'Search results' : 'Quick navigation'}
            </p>
          </div>
          <div className="max-h-[330px] overflow-y-auto p-1.5">
            {flatResults.length === 0 && (
              <div className="px-3 py-6 text-center">
                <p className="text-xs font-semibold text-slate-600">No matches found</p>
                <p className="mt-1 text-[10.5px] text-slate-400">Try an area name, city or page.</p>
              </div>
            )}
            {flatResults.map((result, index) => {
              const Icon = result.type === 'area' ? MapPin : result.icon
              return (
                <button
                  key={result.id || result.path}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectResult(result)}
                  className={classNames(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition',
                    activeIndex === index ? 'bg-slate-100' : 'hover:bg-slate-50',
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 ring-1 ring-slate-200">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-semibold text-slate-700">
                      {result.type === 'area' ? result.name : result.label}
                    </span>
                    <span className="block truncate text-[9.5px] text-slate-400">
                      {result.type === 'area'
                        ? `${result.id} · ${result.city} · ${result.technology}`
                        : `Navigate to ${result.label}`}
                    </span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2 text-[9px] text-slate-400">
            <span>↑↓ to navigate · ↵ to open</span>
            <span className="font-semibold text-slate-500">NETOPTIM Search</span>
          </div>
        </div>
      )}
    </div>
  )
}

function NotificationMenu() {
  const [items, setItems] = useState(seedNotifications)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const unread = items.filter((item) => item.unread).length

  useEffect(() => {
    const handler = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markAll = () => setItems((current) => current.map((item) => ({ ...item, unread: false })))

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="focus-ring relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-slate-500 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-800"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <>
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[8px] font-bold text-white">
              {unread}
            </span>
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[340px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Notifications</p>
              <p className="text-[10px] text-slate-400">{unread} unread updates</p>
            </div>
            <button
              type="button"
              onClick={markAll}
              className="text-[10.5px] font-semibold text-brand-600 hover:text-brand-700"
            >
              Mark all read
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((item) => {
              const toneClasses = {
                amber: 'bg-amber-500',
                violet: 'bg-violet-500',
                blue: 'bg-blue-500',
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setItems((current) =>
                      current.map((notif) =>
                        notif.id === item.id ? { ...notif, unread: false } : notif,
                      ),
                    )
                  }
                  className="flex w-full gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                >
                  <span
                    className={classNames(
                      'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                      item.unread ? toneClasses[item.tone] || 'bg-blue-500' : 'bg-slate-300',
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11.5px] font-semibold text-slate-800">{item.title}</span>
                    <span className="mt-0.5 block text-[10.5px] leading-relaxed text-slate-500">
                      {item.detail}
                    </span>
                    <span className="mt-1 block text-[9px] font-medium text-slate-400">{item.time}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              navigate('/analytics')
            }}
            className="w-full border-t border-slate-100 bg-slate-50/60 py-2.5 text-center text-[10.5px] font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            View all activity
          </button>
        </div>
      )}
    </div>
  )
}

function ProfileMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const { addToast } = useApp()

  useEffect(() => {
    const handler = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const go = (path) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="focus-ring flex items-center gap-2.5 rounded-xl p-1 pr-1.5 transition hover:bg-slate-50 sm:p-1.5"
      >
        <Avatar name="Omar Al-Harbi" size="md" status />
        <span className="hidden text-left xl:block">
          <span className="block max-w-[115px] truncate text-[11.5px] font-semibold text-slate-800">
            Omar Al-Harbi
          </span>
          <span className="block text-[9px] text-slate-400">Network Administrator</span>
        </span>
        <ChevronDown
          className={classNames(
            'hidden h-3.5 w-3.5 text-slate-400 transition sm:block',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float animate-fade-in">
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
            <Avatar name="Omar Al-Harbi" size="lg" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-900">Omar Al-Harbi</p>
              <p className="truncate text-[10px] text-slate-400">omar@netoptim.demo</p>
            </div>
          </div>
          <div className="p-1.5">
            <button
              type="button"
              onClick={() => go('/settings')}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11.5px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <UserRound className="h-4 w-4 text-slate-400" /> Profile settings
            </button>
            <button
              type="button"
              onClick={() => go('/settings')}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11.5px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <Settings className="h-4 w-4 text-slate-400" /> API configuration
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                addToast({
                  type: 'info',
                  title: 'Help center',
                  message: 'Documentation will be available when the backend is connected.',
                })
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11.5px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <CircleHelp className="h-4 w-4 text-slate-400" /> Help & documentation
            </button>
          </div>
          <div className="border-t border-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                addToast({
                  type: 'info',
                  title: 'Demo session',
                  message: 'Authentication will be connected to the backend in production.',
                })
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11.5px] font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Topbar({ onMenuClick }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { areas } = useApp()
  const meta = getPageMeta(location.pathname)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  useEffect(() => {
    setMobileSearchOpen(false)
  }, [location.pathname])

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="flex h-[70px] items-center gap-3 px-4 sm:px-5 lg:px-7">
        <button
          type="button"
          onClick={onMenuClick}
          className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-[20px] w-[20px]" />
        </button>

        <div className="min-w-0 flex-1 lg:flex-none">
          <div className="flex items-center gap-1.5 text-[9.5px] font-medium uppercase tracking-[0.1em] text-slate-400">
            <span>{meta.section}</span>
            <ChevronRight className="h-2.5 w-2.5" />
            <span className="truncate text-slate-500">{meta.breadcrumb}</span>
          </div>
          <Link
            to={location.pathname}
            className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-slate-800"
          >
            {meta.title}
          </Link>
        </div>

        <div className="hidden flex-1 justify-center px-4 md:flex">
          <GlobalSearch areas={areas} onNavigate={navigate} />
        </div>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 md:hidden"
            aria-label="Open search"
          >
            {mobileSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>
          <NotificationMenu />
          <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />
          <ProfileMenu />
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-slate-100 p-3 md:hidden">
          <GlobalSearch areas={areas} onNavigate={navigate} compact />
        </div>
      )}
    </header>
  )
}
