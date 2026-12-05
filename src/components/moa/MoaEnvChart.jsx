import { useEffect, useRef } from 'react'

export default function MoaEnvChart({ optimized, reductionLabel }) {
  const initialRef = useRef(null)
  const optRef = useRef(null)
  const areaRef = useRef(null)

  useEffect(() => {
    const initial = initialRef.current
    const opt = optRef.current
    const area = areaRef.current
    const paths = [initial, opt].filter(Boolean)
    if (!paths.length) return undefined

    const lengths = paths.map((path) => path.getTotalLength())
    paths.forEach((path, index) => {
      path.style.strokeDasharray = String(lengths[index])
      path.style.strokeDashoffset = String(lengths[index])
      path.style.transition = 'none'
    })
    if (area) {
      area.style.opacity = '0'
      area.style.transition = 'none'
    }

    const t1 = setTimeout(() => {
      paths.forEach((path, index) => {
        path.style.transition = `stroke-dashoffset 1.7s cubic-bezier(.2,.8,.2,1) ${index * 0.25}s`
        path.style.strokeDashoffset = '0'
      })
      if (area) {
        area.style.transition = 'opacity 1.4s ease .4s'
        area.style.opacity = '1'
      }
    }, 450)

    const t2 = setTimeout(() => {
      if (initial) {
        initial.style.transition = 'none'
        initial.style.strokeDasharray = '4 5'
        initial.style.strokeDashoffset = '0'
      }
    }, 3100)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 360 132"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="moa-env-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10b981" stopOpacity=".26" />
          <stop offset="1" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className="stroke-slate-200 dark:stroke-slate-700" strokeDasharray="3 5">
        <line x1="26" y1="18" x2="350" y2="18" />
        <line x1="26" y1="50" x2="350" y2="50" />
        <line x1="26" y1="82" x2="350" y2="82" />
        <line x1="26" y1="114" x2="350" y2="114" />
      </g>
      <g className="fill-slate-400 text-[7px]" textAnchor="end">
        <text x="20" y="20">100</text>
        <text x="20" y="84">50</text>
        <text x="20" y="116">0</text>
      </g>

      <path
        ref={initialRef}
        d="M28 46C76 42 128 49 180 48S268 42 312 46"
        fill="none"
        stroke="#f43f5e"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        opacity=".5"
        className="moa-draw-line"
      />
      <path
        ref={areaRef}
        d="M28 46C76 52 128 60 180 68S282 92 312 100L312 120 28 120Z"
        fill="url(#moa-env-area)"
      />
      <path
        ref={optRef}
        d="M28 46C76 52 128 60 180 68s72 16 132 32"
        fill="none"
        stroke="#10b981"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="moa-draw-line moa-env-opt"
      />
      <circle cx="312" cy="100" r="3.2" fill="#059669" className="moa-env-dot" />
      <text
        x="304"
        y="89"
        className="fill-emerald-700 text-[8px] font-semibold dark:fill-emerald-300"
        textAnchor="end"
      >
        {reductionLabel ?? (optimized ? '−9.8%' : '—')}
      </text>
      <g className="fill-slate-400 text-[7px]">
        <text x="28" y="130">Initial</text>
        <text x="272" y="130">Optimized</text>
      </g>
    </svg>
  )
}
