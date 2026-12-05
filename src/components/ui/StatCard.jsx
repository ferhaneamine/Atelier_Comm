import { useId } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from './Card'
import { classNames } from '../../utils/formatters'

const tones = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 ring-blue-100',
    spark: '#2563eb',
    gradient: '#dbeafe',
  },
  violet: {
    icon: 'bg-violet-50 text-violet-600 ring-violet-100',
    spark: '#7c3aed',
    gradient: '#ede9fe',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    spark: '#10b981',
    gradient: '#d1fae5',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-amber-100',
    spark: '#f59e0b',
    gradient: '#fef3c7',
  },
  cyan: {
    icon: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
    spark: '#0891b2',
    gradient: '#cffafe',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 ring-rose-100',
    spark: '#e11d48',
    gradient: '#ffe4e6',
  },
}

function Sparkline({ data = [], color, gradient }) {
  const id = useId().replace(/:/g, '')
  if (!data.length) return null
  const width = 88
  const height = 34
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - 3 - ((value - min) / range) * (height - 7)
    return [x, y]
  })
  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `M0,${height} L${line.replace(/ /g, ' L')} L${width},${height} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[34px] w-[88px] shrink-0 overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={gradient} stopOpacity="0.9" />
          <stop offset="100%" stopColor={gradient} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} opacity="0.7" />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="2.2"
        fill="white"
        stroke={color}
        strokeWidth="1.6"
      />
    </svg>
  )
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  trend,
  compare = 'vs. previous month',
  positive = true,
  trendDirection,
  trendLabel,
  tone = 'blue',
  sparkData,
  link,
  delayClass = '',
  className = '',
}) {
  const navigate = useNavigate()
  const palette = tones[tone] || tones.blue
  const direction = trendDirection || (positive ? 'up' : 'down')
  const TrendIcon = direction === 'down' ? TrendingDown : TrendingUp

  return (
    <Card
      className={classNames(
        'group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float',
        link && 'cursor-pointer',
        delayClass,
        className,
      )}
      onClick={link ? () => navigate(link) : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[12.5px] font-semibold text-slate-500">{label}</p>
        <span
          className={classNames(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
            palette.icon,
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-1">
          <span className="font-display text-[27px] font-bold leading-none tracking-[-0.035em] text-slate-950">
            {value}
          </span>
          {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
        </div>
        <Sparkline data={sparkData} color={palette.spark} gradient={palette.gradient} />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1.5">
          {trend !== undefined && trend !== null ? (
            <>
              <span
                className={classNames(
                  'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold',
                  positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600',
                )}
              >
                <TrendIcon className="h-3 w-3" />
                {trend}
              </span>
              <span className="truncate text-[10.5px] text-slate-400">{trendLabel || compare}</span>
            </>
          ) : (
            <span className="text-[10.5px] text-slate-400">{compare}</span>
          )}
        </div>
        {link && (
          <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
        )}
      </div>
    </Card>
  )
}
