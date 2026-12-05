import { useEffect, useMemo, useRef, useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '../ui/Card'
import { classNames } from '../../utils/formatters'

function useCountUp(target, decimals, delay = 0, duration = 1300) {
  const [text, setText] = useState((0).toFixed(decimals))
  const current = useRef(0)

  useEffect(() => {
    let raf = 0
    const timer = setTimeout(() => {
      const from = current.current
      const t0 = performance.now()
      const step = (t) => {
        const p = Math.min(1, (t - t0) / duration)
        const e = 1 - Math.pow(1 - p, 3)
        const value = from + (target - from) * e
        current.current = value
        setText(value.toFixed(decimals))
        if (p < 1) raf = requestAnimationFrame(step)
        else {
          current.current = target
          setText(target.toFixed(decimals))
        }
      }
      raf = requestAnimationFrame(step)
    }, delay)

    return () => {
      clearTimeout(timer)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [target, decimals, delay, duration])

  return text
}

const tones = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 ring-blue-100',
    spark: '#2563eb',
  },
  green: {
    icon: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    spark: '#10b981',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-amber-100',
    spark: '#f59e0b',
  },
  teal: {
    icon: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
    spark: '#0891b2',
  },
}

function Sparkline({ seed, color }) {
  const bars = useMemo(
    () => Array.from({ length: 12 }, () => 4 + Math.random() * 18),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed],
  )
  return (
    <svg className="h-7 w-[52px] shrink-0 overflow-visible" viewBox="0 0 52 28" aria-hidden="true">
      {bars.map((height, index) => (
        <rect
          key={index}
          className="moa-spark-bar"
          x={+(index * 4.3 + 1).toFixed(1)}
          y={+(26 - height).toFixed(1)}
          width="2.5"
          height={+height.toFixed(1)}
          rx="1"
          fill={color}
          opacity="0.85"
          style={{ animationDelay: `${(index * 0.045).toFixed(2)}s` }}
        />
      ))}
    </svg>
  )
}

export default function MoaKpi({
  icon: Icon,
  tone,
  title,
  value,
  decimals = 0,
  suffix,
  delta,
  compare = 'vs. previous run',
  down = false,
  delay = 300,
  seed,
}) {
  const text = useCountUp(value, decimals, delay, 1300)
  const palette = tones[tone] || tones.blue

  const rawDelta = String(delta ?? '').trim()
  const rising = rawDelta.startsWith('▲')
  const falling = rawDelta.startsWith('▼')
  const cleanDelta = rawDelta.replace(/^[▲▼]\s*/, '')
  const beneficial = down ? falling : rising
  const TrendIcon = rising ? TrendingUp : TrendingDown

  return (
    <Card className="animate-fade-up p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[12.5px] font-semibold text-slate-500">{title}</p>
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
          <span className="font-display text-[27px] font-bold leading-none tracking-[-0.035em] text-slate-950 tabular-nums">
            {text}
          </span>
          {suffix && <span className="text-xs font-medium text-slate-500">{suffix}</span>}
        </div>
        <Sparkline seed={seed} color={palette.spark} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        {cleanDelta ? (
          <span
            className={classNames(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold',
              beneficial ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600',
            )}
          >
            <TrendIcon className="h-3 w-3" />
            {cleanDelta}
          </span>
        ) : (
          <span />
        )}
        <span className="truncate text-[10.5px] text-slate-400">{compare}</span>
      </div>
    </Card>
  )
}
