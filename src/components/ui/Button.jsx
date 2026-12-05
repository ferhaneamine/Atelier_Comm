import { Loader2 } from 'lucide-react'
import { classNames } from '../../utils/formatters'

const variants = {
  primary:
    'bg-brand-600 text-white shadow-[0_8px_20px_-8px_rgba(37,99,235,0.65)] hover:bg-brand-700 active:bg-brand-800 disabled:bg-brand-300',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100',
  outline:
    'border border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-300 hover:bg-brand-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger:
    'bg-rose-600 text-white shadow-[0_8px_20px_-8px_rgba(225,29,72,0.55)] hover:bg-rose-700',
  success:
    'bg-emerald-600 text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.55)] hover:bg-emerald-700',
  dark: 'bg-navy-900 text-white hover:bg-navy-800',
  white: 'bg-white text-slate-900 shadow-sm hover:bg-slate-50',
}

const sizes = {
  xs: 'h-8 rounded-lg px-2.5 text-[11px]',
  sm: 'h-9 rounded-lg px-3 text-xs',
  md: 'h-10 rounded-xl px-4 text-[13px]',
  lg: 'h-12 rounded-xl px-5 text-sm',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classNames(
        'focus-ring inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        Icon && <Icon className={size === 'xs' || size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      )}
      {children}
      {IconRight && !loading && (
        <IconRight className={size === 'xs' || size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      )}
    </button>
  )
}
