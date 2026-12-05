import {
  Activity,
  Gauge,
  Leaf,
  MapPin,
  Pencil,
  RadioTower,
  Signal,
  Users,
  Zap,
} from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { StatusBadge, TechnologyBadge } from '../ui/Badge'
import ProgressBar from '../ui/ProgressBar'
import { formatCompact, formatNumber } from '../../utils/formatters'

function Metric({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
      <div className="flex items-center gap-1.5 text-slate-400">
        <Icon className="h-3 w-3" />
        <span className="text-[9px] font-bold uppercase tracking-[0.1em]">{label}</span>
      </div>
      <p className="mt-1.5 text-sm font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-0.5 text-[9.5px] text-slate-400">{hint}</p>}
    </div>
  )
}

export default function AreaDetailsModal({ area, open, onClose, onEdit, threshold = 78 }) {
  if (!area) return null

  const impactTone =
    area.environmentalImpact > 30 ? 'rose' : area.environmentalImpact > 18 ? 'amber' : 'emerald'
  const qualityTone =
    area.quality < 70 ? 'rose' : area.quality < threshold ? 'amber' : 'emerald'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Area details"
      subtitle={`${area.id} · Network footprint profile`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button icon={Pencil} onClick={() => onEdit?.(area)}>
            Edit area
          </Button>
        </>
      }
    >
      <div className="relative overflow-hidden bg-gradient-to-r from-navy-950 via-[#102544] to-[#1b2f56] px-5 py-5 sm:px-6">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />
        <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] text-blue-300">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-white">{area.name}</h3>
              <p className="mt-0.5 text-[10.5px] text-slate-400">
                {area.city} · {area.region} region
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TechnologyBadge technology={area.technology} />
            <StatusBadge status={area.status} />
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3">
          <span className="text-[9.5px] text-slate-400">
            Coordinates <span className="ml-1 font-medium text-slate-200">{area.coordinates || '—'}</span>
          </span>
          <span className="text-[9.5px] text-slate-400">
            Uptime <span className="ml-1 font-medium text-emerald-300">{area.uptime || 99.9}%</span>
          </span>
        </div>
      </div>

      <div className="space-y-5 px-5 py-5 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric
            icon={Users}
            label="Population"
            value={formatCompact(area.population)}
            hint={`${formatNumber(area.population)} people`}
          />
          <Metric
            icon={Activity}
            label="Active users"
            value={formatCompact(area.users)}
            hint={`${Math.round((area.users / area.population) * 100)}% penetration`}
          />
          <Metric icon={Signal} label="Traffic" value={`${area.trafficDemand}%`} hint="Busy-hour load" />
          <Metric icon={Gauge} label="Quality" value={`${area.quality} / 100`} hint="Measured index" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <RadioTower className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Network quality</span>
              </div>
              <span className="text-sm font-bold text-slate-900">{area.quality}</span>
            </div>
            <ProgressBar value={area.quality} tone={qualityTone} className="mt-3" />
            <div className="mt-2 flex items-center justify-between text-[9.5px] text-slate-400">
              <span>Quality floor {threshold}</span>
              <span className={area.quality >= threshold ? 'font-semibold text-emerald-600' : 'font-semibold text-amber-600'}>
                {area.quality >= threshold ? 'Above threshold' : 'Action required'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Leaf className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-700">Environmental impact</span>
              </div>
              <span className="text-sm font-bold text-slate-900">{area.environmentalImpact}</span>
            </div>
            <ProgressBar value={area.environmentalImpact} tone={impactTone} className="mt-3" />
            <div className="mt-2 flex items-center justify-between text-[9.5px] text-slate-400">
              <span>tCO₂e monthly score</span>
              <span className="font-semibold text-slate-600">
                {area.environmentalImpact > 30 ? 'High' : area.environmentalImpact > 18 ? 'Moderate' : 'Low'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-amber-600 shadow-sm">
              <Zap className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Energy consumption
              </p>
              <p className="text-[13px] font-bold text-slate-800">{area.energy} MWh / month</p>
            </div>
          </div>
          <p className="hidden text-[10px] text-slate-400 sm:block">
            Estimated from active radio units
          </p>
        </div>
      </div>
    </Modal>
  )
}
