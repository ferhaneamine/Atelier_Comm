import { NavLink, useNavigate } from 'react-router-dom'
import {
  Activity,
  ChevronRight,
  ChevronsUpDown,
  Network,
  Sparkles,
  X,
} from 'lucide-react'
import { navGroups } from '../../utils/navigation'
import { classNames } from '../../utils/formatters'
import Avatar from '../ui/Avatar'

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-blue-500 to-violet-600 shadow-[0_8px_24px_-6px_rgba(59,130,246,0.55)]">
        <Network className="h-[21px] w-[21px] text-white" strokeWidth={2.1} />
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-navy-950 bg-emerald-400" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-display text-[18px] font-extrabold tracking-[0.09em] text-white">
            NETOPTIM
          </span>
          <span className="rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-blue-200">
            v2.4
          </span>
        </div>
        <p className="mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-slate-500">
          Network Intelligence
        </p>
      </div>
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate()

  return (
    <>
      <div
        className={classNames(
          'fixed inset-0 z-40 bg-navy-950/55 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-hidden bg-navy-950 transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="pointer-events-none absolute -left-24 -top-20 h-64 w-64 rounded-full bg-blue-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-1/3 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30" />

        <div className="relative flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
          <Brand />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-5 sidebar-scroll">
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-blue-400/15 bg-blue-500/[0.07] px-3 py-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
              <Sparkles className="h-3 w-3" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-semibold text-blue-100">Demo environment</p>
              <p className="truncate text-[9.5px] text-slate-500">Live MOMOA on Command Center</p>
            </div>
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-amber-400" />
          </div>

          <nav className="space-y-6">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.17em] text-slate-600">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={onClose}
                        className={({ isActive }) =>
                          classNames(
                            'sidebar-link group',
                            isActive ? 'sidebar-link-active' : 'sidebar-link-idle',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-blue-400 to-violet-500 shadow-[0_0_12px_rgba(96,165,250,0.7)]" />
                            )}
                            <Icon
                              className={classNames(
                                'h-[18px] w-[18px] shrink-0 transition-colors',
                                isActive
                                  ? 'text-blue-300'
                                  : 'text-slate-500 group-hover:text-slate-300',
                              )}
                              strokeWidth={1.9}
                            />
                            <span className="flex-1">{item.label}</span>
                            {item.label === 'MOA Algorithm' && (
                              <span className="flex h-4 items-center rounded bg-violet-400/15 px-1.5 text-[8px] font-bold uppercase tracking-wider text-violet-300">
                                Core
                              </span>
                            )}
                            {isActive && <ChevronRight className="h-3.5 w-3.5 text-slate-500" />}
                          </>
                        )}
                      </NavLink>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-7 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10px] font-semibold text-slate-300">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                Core network
              </span>
              <span className="flex items-center gap-1.5 text-[9px] font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-400" />
                Online
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {[
                { label: 'CPU', value: '42%' },
                { label: 'Load', value: '68%' },
                { label: 'Health', value: '99%' },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-white/[0.04] px-2 py-1.5 text-center">
                  <p className="text-[8px] uppercase tracking-wider text-slate-500">{item.label}</p>
                  <p className="mt-0.5 text-[10px] font-bold text-slate-300">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative shrink-0 border-t border-white/[0.06] p-3.5">
          <button
            type="button"
            onClick={() => {
              navigate('/settings')
              onClose?.()
            }}
            className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/[0.05]"
          >
            <Avatar name="Omar Al-Harbi" size="md" status />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-slate-200">Omar Al-Harbi</p>
              <p className="truncate text-[10px] text-slate-500">Network Administrator</p>
            </div>
            <ChevronsUpDown className="h-3.5 w-3.5 text-slate-600 transition group-hover:text-slate-400" />
          </button>
          <p className="mt-2 px-2 text-[8.5px] uppercase tracking-[0.12em] text-slate-700">
            NETOPTIM · Frontend preview · 2026
          </p>
        </div>
      </aside>
    </>
  )
}
