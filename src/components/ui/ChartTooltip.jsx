import { formatNumber } from '../../utils/formatters'

export default function ChartTooltip({
  active,
  payload,
  label,
  formatter,
  suffix = '',
  labelPrefix = '',
  hideLabel = false,
}) {
  if (!active || !payload?.length) return null

  return (
    <div className="chart-tooltip min-w-[130px]">
      {!hideLabel && label !== undefined && label !== null && (
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {labelPrefix}
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry) => {
          const value = formatter ? formatter(entry.value, entry.name, entry) : formatNumber(entry.value)
          return (
            <div key={`${entry.dataKey}-${entry.name}`} className="flex items-center justify-between gap-5 text-[11.5px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: entry.color || entry.payload?.fill || '#60a5fa' }}
                />
                {entry.name}
              </span>
              <span className="font-semibold text-white">
                {value}
                {suffix}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
