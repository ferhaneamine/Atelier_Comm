import { AlertCircle } from 'lucide-react'
import { classNames } from '../../utils/formatters'

export function Field({ label, error, hint, required, children, className = '', htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label className="field-label" htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      ) : (
        hint && <p className="field-hint">{hint}</p>
      )}
    </div>
  )
}

export function Input({ className = '', invalid = false, ...props }) {
  return (
    <input
      className={classNames(
        'input-base',
        invalid && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10',
        className,
      )}
      {...props}
    />
  )
}

export function Select({ className = '', invalid = false, children, ...props }) {
  return (
    <select
      className={classNames(
        'input-base appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20fill=%27none%27%20viewBox=%270%200%2024%2024%27%20stroke=%27%2394a3b8%27%20stroke-width=%272%27%3E%3Cpath%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9',
        invalid && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ className = '', invalid = false, ...props }) {
  return (
    <textarea
      className={classNames(
        'input-base min-h-[96px] resize-y py-3',
        invalid && 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10',
        className,
      )}
      {...props}
    />
  )
}

export function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-slate-800">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={classNames(
          'focus-ring relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-brand-600' : 'bg-slate-200',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <span
          className={classNames(
            'inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[23px]' : 'translate-x-[3px]',
          )}
        />
      </button>
    </label>
  )
}
