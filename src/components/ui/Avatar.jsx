import { classNames } from '../../utils/formatters'

export default function Avatar({ name = 'User', size = 'md', className = '', status = false }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const sizes = {
    sm: 'h-8 w-8 text-[10px]',
    md: 'h-9 w-9 text-[11px]',
    lg: 'h-11 w-11 text-[13px]',
    xl: 'h-16 w-16 text-xl',
  }

  return (
    <span className={classNames('relative inline-flex shrink-0', className)}>
      <span
        className={classNames(
          'flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 font-bold text-white ring-2 ring-white',
          sizes[size],
        )}
      >
        {initials || 'NT'}
      </span>
      {status && (
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
      )}
    </span>
  )
}
