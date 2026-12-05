import { Search } from 'lucide-react'
import { classNames } from '../../utils/formatters'

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  className = '',
  inputClassName = '',
  shortcut,
  ...props
}) {
  return (
    <div className={classNames('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        className={classNames('input-base input-with-icon pr-20', inputClassName)}
        {...props}
      />
      {shortcut && (
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-400 sm:inline-block">
          {shortcut}
        </kbd>
      )}
    </div>
  )
}
