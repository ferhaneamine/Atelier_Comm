import { useState } from 'react'
import { Map as MapIcon } from 'lucide-react'
import { Card, CardHeader } from '../ui/Card'
import Badge from '../ui/Badge'
import { classNames } from '../../utils/formatters'

const LAYERS = [
  { id: '5g', label: '5G coverage', color: '#0891b2' },
  { id: '4g', label: '4G coverage', color: '#2563eb' },
  { id: 'opt', label: 'Optimal allocation', color: '#10b981' },
]

export default function MoaNetworkMap({ running, optimized }) {
  const [zoom, setZoom] = useState(1)
  const [layers, setLayers] = useState({ '5g': true, '4g': true, opt: true })

  const toggle = (id) => setLayers((previous) => ({ ...previous, [id]: !previous[id] }))
  const setSafeZoom = (value) => setZoom(Math.min(1.6, Math.max(0.8, value)))
  const status = running ? 'Running' : optimized ? 'Optimized' : 'Ready'
  const statusTone = running ? 'amber' : optimized ? 'emerald' : 'blue'

  return (
    <Card className="flex h-full flex-col overflow-hidden animate-fade-up">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
              <MapIcon className="h-3.5 w-3.5" />
            </span>
            Network Topology
          </span>
        }
        subtitle="5G core, 4G edge and the optimized allocation footprint"
        action={
          <Badge tone={statusTone} dot>
            {status}
          </Badge>
        }
      />

      <div className="relative min-h-[330px] flex-1 overflow-hidden bg-slate-50/70">
        <svg
          className="h-full w-full"
          viewBox="0 0 460 250"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id="moa-map-grid" width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M26 0H0v26" fill="none" stroke="rgba(15,23,42,.055)" />
            </pattern>
            <radialGradient id="moa-cov-cyan">
              <stop offset="0" stopColor="#06b6d4" stopOpacity=".34" />
              <stop offset=".55" stopColor="#06b6d4" stopOpacity=".11" />
              <stop offset="1" stopColor="#06b6d4" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moa-cov-blue">
              <stop offset="0" stopColor="#2563eb" stopOpacity=".3" />
              <stop offset=".55" stopColor="#2563eb" stopOpacity=".1" />
              <stop offset="1" stopColor="#2563eb" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moa-cov-green">
              <stop offset="0" stopColor="#10b981" stopOpacity=".32" />
              <stop offset=".55" stopColor="#10b981" stopOpacity=".1" />
              <stop offset="1" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="460" height="250" fill="url(#moa-map-grid)" />

          <g
            id="mapScene"
            transform={`translate(230 125) scale(${zoom}) translate(-230 -125)`}
            style={{ transition: 'transform .5s cubic-bezier(.2,.8,.2,1)' }}
          >
            <g stroke="rgba(100,116,139,.18)" strokeWidth="1.2" fill="none">
              <path d="M-10 176C90 158 150 198 250 172S400 146 470 158" />
              <path d="M66 -10c20 70-10 180 30 270" />
              <path d="M348 -10c-30 80 20 170-10 270" />
              <path d="M-10 84C140 99 300 64 470 96" />
              <path d="M-10 218C150 205 330 232 470 214" />
            </g>

            <g stroke="#2563eb" strokeWidth="1" strokeDasharray="3 6" opacity=".28" fill="none">
              <path d="M150 116 262 86M262 86 198 180M198 180 150 116" />
            </g>

            <g
              className={classNames('moa-zone', !layers['5g'] && 'opacity-10')}
              transform="translate(150 116)"
            >
              <circle className="moa-cov" r="86" fill="url(#moa-cov-cyan)" />
              <circle className="moa-ring" r="40" stroke="rgba(8,145,178,.42)" />
              <circle
                className="moa-ring"
                r="60"
                stroke="rgba(8,145,178,.28)"
                style={{ animationDelay: '1.1s' }}
              />
              <circle
                className="moa-ring"
                r="80"
                stroke="rgba(8,145,178,.18)"
                style={{ animationDelay: '2.2s' }}
              />
              <g className="moa-tower">
                <line x1="0" y1="0" x2="0" y2="-24" className="stroke-cyan-700 dark:stroke-cyan-300" strokeWidth="1.6" />
                <path d="M-8 -9 0 -24 8 -9" fill="none" className="stroke-cyan-700 dark:stroke-cyan-300" strokeWidth="1.5" />
                <circle className="moa-beacon" cx="0" cy="-25" r="2.7" fill="#0e7490" />
                <circle cx="0" cy="0" r="2.2" fill="#0891b2" />
              </g>
              <text
                x="0"
                y="-34"
                textAnchor="middle"
                className="fill-cyan-700 text-[7px] font-semibold dark:fill-cyan-300"
                letterSpacing="1"
              >
                5G · CORE
              </text>
            </g>

            <g
              className={classNames('moa-zone', !layers['4g'] && 'opacity-10')}
              transform="translate(262 86)"
            >
              <circle className="moa-cov" r="66" fill="url(#moa-cov-blue)" />
              <circle className="moa-ring" r="30" stroke="rgba(37,99,235,.42)" />
              <circle
                className="moa-ring"
                r="48"
                stroke="rgba(37,99,235,.26)"
                style={{ animationDelay: '1.4s' }}
              />
              <g className="moa-tower">
                <line x1="0" y1="0" x2="0" y2="-20" className="stroke-blue-700 dark:stroke-blue-300" strokeWidth="1.5" />
                <path d="M-7 -8 0 -20 7 -8" fill="none" className="stroke-blue-700 dark:stroke-blue-300" strokeWidth="1.4" />
                <circle className="moa-beacon b2" cx="0" cy="-21" r="2.4" fill="#1d4ed8" />
                <circle cx="0" cy="0" r="2" fill="#2563eb" />
              </g>
              <text
                x="0"
                y="-30"
                textAnchor="middle"
                className="fill-blue-700 text-[7px] font-semibold dark:fill-blue-300"
                letterSpacing="1"
              >
                4G · EDGE
              </text>
            </g>

            <g
              className={classNames('moa-zone', !layers.opt && 'opacity-10')}
              transform="translate(198 180)"
            >
              <circle className="moa-cov" r="58" fill="url(#moa-cov-green)" />
              <circle className="moa-ring" r="26" stroke="rgba(5,150,105,.45)" />
              <circle
                className="moa-ring"
                r="42"
                stroke="rgba(5,150,105,.28)"
                style={{ animationDelay: '1.7s' }}
              />
              <g className="moa-tower">
                <line x1="0" y1="0" x2="0" y2="-16" className="stroke-emerald-700 dark:stroke-emerald-300" strokeWidth="1.5" />
                <path d="M-6 -6 0 -16 6 -6" fill="none" className="stroke-emerald-700 dark:stroke-emerald-300" strokeWidth="1.4" />
                <circle className="moa-beacon b3" cx="0" cy="-17" r="2.2" fill="#047857" />
                <circle cx="0" cy="0" r="2" fill="#10b981" />
              </g>
              <text
                x="0"
                y="-26"
                textAnchor="middle"
                className="fill-emerald-700 text-[7px] font-semibold dark:fill-emerald-300"
                letterSpacing="1"
              >
                OPTIMAL
              </text>
            </g>

            <g fill="#0284c7">
              <circle r="2.2">
                <animateMotion dur="4s" repeatCount="indefinite" path="M150 116 262 86" />
              </circle>
              <circle r="1.8" fill="#059669">
                <animateMotion dur="5s" begin="1s" repeatCount="indefinite" path="M262 86 198 180" />
              </circle>
              <circle r="1.8">
                <animateMotion dur="4.6s" begin="2s" repeatCount="indefinite" path="M198 180 150 116" />
              </circle>
            </g>
          </g>
        </svg>

        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/90 px-2 py-1.5 shadow-sm backdrop-blur">
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              className={classNames(
                'inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900',
                !layers[layer.id] && 'opacity-40',
              )}
              onClick={() => toggle(layer.id)}
              aria-pressed={layers[layer.id]}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: layer.color,
                  boxShadow: `0 0 0 3px ${layer.color}1f`,
                }}
              />
              {layer.label}
            </button>
          ))}
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setSafeZoom(zoom + 0.15)}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setSafeZoom(zoom - 0.15)}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
          >
            −
          </button>
        </div>

        <div
          className={classNames(
            'pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-blue-400/15 to-transparent',
            running && 'moa-scan',
          )}
        />
      </div>
    </Card>
  )
}
