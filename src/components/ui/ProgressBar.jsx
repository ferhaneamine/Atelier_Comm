import { classNames } from '../../utils/formatters'

export default function ProgressBar({
  value = 0,
  tone = 'blue',
  size = 'md',
  className = '',
  animated = false,
  trackClassName = '',
}) {
  const safe = Math.min(100, Math.max(0, Number(value) || 0))
  const tones = {
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600',
    violet: 'bg-gradient-to-r from-violet-500 to-purple-600',
    emerald: 'bg-gradient-to-r from-emerald-400 to-emerald-600',
    amber: 'bg-gradient-to-r from-amber-400 to-orange-500',
    rose: 'bg-gradient-to-r from-rose-500 to-rose-600',
    brand: 'bg-gradient-to-r from-brand-500 to-blue-600',
    gradient: 'bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500',
  }
  const heights = {
    xs: 'h-1',
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-2.5',
  }
  return (
    <div
      className={classNames(
        'w-full overflow-hidden rounded-full bg-slate-100',
        heights[size],
        trackClassName,
        className,
      )}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={classNames(
          'h-full rounded-full transition-[width] duration-700 ease-out',
          tones[tone],
          animated && 'bg-[length:200%_100%] animate-pulse-soft',
        )}
        style={{ width: `${safe}%` }}
      />
    </div>
  )
}
