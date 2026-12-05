import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { classNames } from '../../utils/formatters'

const toastStyles = {
  success: {
    icon: CheckCircle2,
    iconWrap: 'bg-emerald-100 text-emerald-600',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    iconWrap: 'bg-rose-100 text-rose-600',
    bar: 'bg-rose-500',
  },
  warning: {
    icon: AlertTriangle,
    iconWrap: 'bg-amber-100 text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    icon: Info,
    iconWrap: 'bg-blue-100 text-blue-600',
    bar: 'bg-blue-500',
  },
}

export default function ToastContainer() {
  const { toasts, removeToast } = useApp()

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const style = toastStyles[toast.type] || toastStyles.info
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className="pointer-events-auto relative flex w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-4 pr-10 shadow-float animate-scale-in"
          >
            <span className={classNames('absolute inset-y-0 left-0 w-1', style.bar)} />
            <span
              className={classNames(
                'ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                style.iconWrap,
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="ml-3 min-w-0">
              <p className="text-[13px] font-bold text-slate-900">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="absolute right-2 top-2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
