import { classNames } from '../../utils/formatters'

const tones = {
  slate: 'bg-slate-100 text-slate-600 ring-slate-200/70',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200/70',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200/70',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200/70',
  cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-200/70',
  navy: 'bg-navy-900 text-white ring-navy-800',
}

const dotTones = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  cyan: 'bg-cyan-500',
  navy: 'bg-white',
}

export default function Badge({ children, tone = 'slate', className = '', dot = false, icon: Icon }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset',
        tones[tone] || tones.slate,
        className,
      )}
    >
      {dot && <span className={classNames('h-1.5 w-1.5 rounded-full', dotTones[tone])} />}
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </span>
  )
}

export function TechnologyBadge({ technology, className = '' }) {
  return (
    <Badge
      tone={technology === '5G' ? 'violet' : 'blue'}
      dot
      className={classNames('font-bold', className)}
    >
      {technology}
    </Badge>
  )
}

const statusTone = {
  Optimal: 'emerald',
  Completed: 'emerald',
  Stable: 'emerald',
  'Ready to deploy': 'emerald',
  Connected: 'emerald',
  Active: 'emerald',
  Monitoring: 'amber',
  Paused: 'amber',
  Queued: 'amber',
  Idle: 'slate',
  Maintenance: 'slate',
  Underperforming: 'rose',
  'Needs review': 'rose',
  Failed: 'rose',
  Disconnected: 'rose',
  Running: 'blue',
  Simulating: 'violet',
  Demo: 'violet',
}

export function StatusBadge({ status, className = '' }) {
  return (
    <Badge tone={statusTone[status] || 'slate'} dot className={className}>
      {status}
    </Badge>
  )
}

export function DeltaBadge({ value, positive = true, neutral = false, suffix = '' }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold',
        neutral
          ? 'bg-slate-100 text-slate-500'
          : positive
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-rose-50 text-rose-600',
      )}
    >
      {!neutral && (positive ? '↑' : '↓')}
      {value}
      {suffix}
    </span>
  )
}
