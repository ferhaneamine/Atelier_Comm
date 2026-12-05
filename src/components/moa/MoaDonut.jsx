import { useEffect, useMemo, useState } from 'react'
import { classNames } from '../../utils/formatters'

const CIRC = 2 * Math.PI * 70

const PALETTE = ['#7c3aed', '#2563eb', '#0891b2', '#f59e0b', '#e11d48']

const KNOWN_COLORS = {
  '5G NR': '#7c3aed',
  '4G LTE': '#2563eb',
  '4G/5G': '#0891b2',
}

const DEFAULT_SEGMENTS = [
  { label: '5G NR', value: 45 },
  { label: '4G LTE', value: 30 },
  { label: '4G/5G', value: 25 },
]

export default function MoaDonut({ values, segments }) {
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState(null)
  const [selected, setSelected] = useState(0)

  const items = useMemo(() => {
    if (Array.isArray(segments) && segments.length) {
      return segments.map((segment, index) => ({
        label: segment.label,
        value: Number(segment.value) || 0,
        color:
          KNOWN_COLORS[segment.label] ||
          segment.color ||
          PALETTE[index % PALETTE.length],
      }))
    }
    const fallback =
      Array.isArray(values) && values.length
        ? values
        : DEFAULT_SEGMENTS.map((segment) => segment.value)
    return DEFAULT_SEGMENTS.map((segment, index) => ({
      ...segment,
      value: Number(fallback[index] ?? segment.value),
      color: KNOWN_COLORS[segment.label] || PALETTE[index % PALETTE.length],
    }))
  }, [segments, values])

  const activeIndex = Math.min(selected, Math.max(0, items.length - 1))

  useEffect(() => {
    setSelected((current) => Math.min(current, Math.max(0, items.length - 1)))
  }, [items.length])

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 320)
    return () => clearTimeout(timer)
  }, [])

  let cumulative = 0
  const segmentsGeometry = items.map((item) => {
    const length = Math.max(0, (item.value / 100) * CIRC - 3.5)
    const offset = -cumulative
    cumulative += (item.value / 100) * CIRC
    return { length, offset }
  })

  const active = items[activeIndex] || items[0] || DEFAULT_SEGMENTS[0]
  const words = active.label.split(' ')

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-5 sm:flex-row sm:gap-7">
      <div className="relative w-full max-w-[176px]">
        <svg className="block h-auto w-full" viewBox="0 0 200 200" aria-hidden="true">
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            className="stroke-slate-100"
            strokeWidth="17"
          />
          <g transform="rotate(-90 100 100)" fill="none" strokeWidth="17" strokeLinecap="round">
            {segmentsGeometry.map((segment, index) => (
              <circle
                key={`${items[index].label}-${index}`}
                className="moa-donut-seg"
                cx="100"
                cy="100"
                r="70"
                stroke={items[index].color}
                style={{
                  strokeDasharray: ready
                    ? `${segment.length.toFixed(2)} ${(CIRC - segment.length).toFixed(2)}`
                    : `0 ${CIRC}`,
                  strokeDashoffset: segment.offset.toFixed(2),
                  strokeWidth: hover === index ? 20 : 17,
                  opacity: hover === null || hover === index ? 1 : 0.35,
                }}
              />
            ))}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-[24px] font-bold leading-none tracking-tight text-slate-950">
            {Math.round(active.value)}%
          </span>
          <span className="mt-1 text-[8px] font-semibold uppercase leading-tight tracking-[0.1em] text-slate-400">
            {words[0]}
            {words.length > 1 && (
              <>
                <br />
                {words.slice(1).join(' ')}
              </>
            )}
          </span>
        </div>
      </div>

      <div className="flex w-full max-w-[230px] flex-col gap-1 sm:max-w-none sm:flex-1">
        {items.map((item, index) => (
          <button
            key={`${item.label}-${index}`}
            type="button"
            className={classNames(
              'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left transition',
              activeIndex === index ? 'bg-slate-50' : 'hover:bg-slate-50',
            )}
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setSelected(index)}
            aria-label={`${item.label} — ${Math.round(item.value)}%`}
          >
            <i
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate text-[11px] font-medium text-slate-600">{item.label}</span>
            <b className="ml-auto text-[11px] font-bold tabular-nums text-slate-900">
              {Math.round(item.value)}%
            </b>
          </button>
        ))}
      </div>
    </div>
  )
}
