import { classNames } from '../../utils/formatters'

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={classNames(
        'card',
        hover && 'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  subtitle,
  action,
  eyebrow,
  className = '',
  titleClassName = '',
}) {
  return (
    <div
      className={classNames(
        'flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <p className="section-label mb-1">{eyebrow}</p>}
        <h3 className={classNames('font-display text-[15px] font-bold text-slate-900', titleClassName)}>
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}
