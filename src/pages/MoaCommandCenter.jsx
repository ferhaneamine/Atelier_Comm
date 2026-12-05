import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Leaf,
  PieChart,
  RadioTower,
  RefreshCw,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from 'lucide-react'
import MoaKpi from '../components/moa/MoaKpi'
import MoaNetworkMap from '../components/moa/MoaNetworkMap'
import MoaDonut from '../components/moa/MoaDonut'
import MoaEnvChart from '../components/moa/MoaEnvChart'
import MoaCitySkyline from '../components/moa/MoaCitySkyline'
import MoaServiceBandwidth from '../components/moa/MoaServiceBandwidth'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useApp } from '../context/AppContext'
import { checkMoaBackend, fetchMoaDatasets, runMomoa } from '../services/momoaService'
import { classNames, formatCompact, formatNumber } from '../utils/formatters'
import './moa-command.css'

const FALLBACK_DATASETS = [
  { id: 'urban-8', name: 'Urban 4G/5G (8 Slices)', slices: 8 },
  { id: 'smart-city-20', name: 'Smart City 4G/5G (20 Slices)', slices: 20 },
  {
    id: 'tight-green-8',
    name: 'Tight Green & High-QoS Stress (8 Slices)',
    slices: 8,
  },
  { id: 'random-12', name: 'Random 4G/5G (12 Slices)', slices: 12 },
]

const PARAMS = [
  { id: 'population', label: 'Population Size', min: 10, max: 100, step: 5 },
  { id: 'iterations', label: 'Iterations', min: 20, max: 200, step: 10 },
  { id: 'archiveSize', label: 'Archive Size', min: 10, max: 200, step: 10 },
  { id: 'seed', label: 'Random Seed', min: 1, max: 999, step: 1 },
]

const KPI_META = [
  {
    id: 'perf',
    icon: Activity,
    tone: 'blue',
    title: 'Network Performance',
    suffix: '%',
    decimals: 1,
    initial: 58.4,
    optimized: 63.8,
    initialDelta: '▲ +53.4%',
    optimizedDelta: '▲ +67.7%',
    compare: 'vs. SLA floor',
  },
  {
    id: 'qos',
    icon: ShieldCheck,
    tone: 'green',
    title: 'Quality of Service',
    suffix: '%',
    decimals: 1,
    initial: 66.0,
    optimized: 72.8,
    initialDelta: '▲ +49.0%',
    optimizedDelta: '▲ +64.5%',
    compare: 'vs. max achievable',
  },
  {
    id: 'spectrum',
    icon: RadioTower,
    tone: 'amber',
    title: 'Spectrum Used',
    suffix: 'MHz',
    decimals: 1,
    initial: 71.0,
    optimized: 66.5,
    initialDelta: '▼ −52.0%',
    optimizedDelta: '▼ −54.2%',
    down: true,
    compare: 'vs. full allocation',
  },
  {
    id: 'co2',
    icon: Leaf,
    tone: 'teal',
    title: 'CO₂ Emissions',
    suffix: 'kg/h',
    decimals: 1,
    initial: 38.5,
    optimized: 34.3,
    initialDelta: '▼ −60.2%',
    optimizedDelta: '▼ −63.7%',
    down: true,
    compare: 'vs. full allocation',
  },
]

function formatPct(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  if (!Number.isFinite(number)) return null
  return `${number < 0 ? '−' : '+'}${Math.abs(number).toFixed(1)}%`
}

export default function MoaCommandCenter() {
  const navigate = useNavigate()
  const { addToast } = useApp()

  const [params, setParams] = useState({
    population: 50,
    iterations: 100,
    archiveSize: 100,
    seed: 42,
  })
  const [datasetId, setDatasetId] = useState('urban-8')
  const [datasets, setDatasets] = useState(FALLBACK_DATASETS)
  const [backend, setBackend] = useState({
    status: 'checking',
    message: 'Connecting to the MOMOA backend…',
  })
  const [result, setResult] = useState(null)
  const [runSource, setRunSource] = useState('demo')
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [optimized, setOptimized] = useState(false)
  const [done, setDone] = useState(false)

  const progressTimer = useRef(null)

  useEffect(() => {
    document.title = 'NETOPTIM · Command Center'
    return () => {
      document.title = 'NETOPTIM — Smart Network Optimization'
    }
  }, [])

  /* Detect the live MOMOA backend and load its benchmark datasets. */
  const syncBackend = useCallback(async () => {
    setBackend({ status: 'checking', message: 'Connecting to the MOMOA backend…' })
    const health = await checkMoaBackend()
    if (!health.ok) {
      setBackend({
        status: 'offline',
        message: health.message || 'The MOMOA backend is unreachable.',
      })
      return false
    }
    setBackend({
      status: 'online',
      message: `${health.service}${health.version ? ` v${health.version}` : ''}`,
    })
    const remote = await fetchMoaDatasets()
    if (remote.length) {
      setDatasets(remote)
      setDatasetId((current) =>
        remote.some((item) => item.id === current) ? current : remote[0].id,
      )
    }
    return true
  }, [])

  useEffect(() => {
    syncBackend()
  }, [syncBackend])

  /* Animate the progress bar while the backend computes. */
  useEffect(() => {
    if (!running) return undefined
    progressTimer.current = setInterval(() => {
      setProgress((current) =>
        current >= 92 ? current : Math.min(92, current + (92 - current) * 0.08 + 0.35),
      )
    }, 120)
    return () => clearInterval(progressTimer.current)
  }, [running])

  const run = useCallback(async () => {
    if (running) return
    const dataset = datasets.find((item) => item.id === datasetId)
    const payload = {
      dataset: datasetId,
      population: params.population,
      iterations: params.iterations,
      archiveSize: params.archiveSize,
      seed: params.seed,
    }

    setDone(false)
    setProgress(0)
    setRunning(true)

    try {
      const response = await runMomoa(payload)
      setResult(response)
      setRunSource('backend')
      setBackend({ status: 'online', message: 'MOMOA engine online' })
      setProgress(100)
      setOptimized(true)
      setDone(true)

      const front = response?.metrics?.frontSize ?? 0
      const hypervolume = formatCompact(response?.metrics?.hypervolume)
      const runtime = Number(response?.metrics?.runtimeSec)
      const reduction = formatPct(response?.environment?.reductionPct)
      addToast({
        type: 'success',
        title: 'MOMOA optimization complete',
        message: `${front} Pareto solutions · HV ${hypervolume} · ${
          Number.isFinite(runtime) ? runtime.toFixed(2) : '—'
        } s · CO₂ ${reduction ?? '—'}`,
        duration: 6500,
      })
    } catch (error) {
      setRunSource('demo')
      setBackend({
        status: 'offline',
        message: error?.message || 'The MOMOA backend is unreachable.',
      })
      setProgress(100)
      setOptimized(true)
      setDone(true)
      addToast({
        type: 'warning',
        title: 'Backend unreachable — demo values shown',
        message: `Start the optimizer with “py -m backend”, then run again for ${dataset?.name ?? datasetId}.`,
        duration: 6500,
      })
    } finally {
      setRunning(false)
    }
  }, [running, datasets, datasetId, params, addToast])

  useEffect(() => {
    if (!done) return undefined
    const timer = setTimeout(() => {
      setDone(false)
      setProgress(0)
    }, 3600)
    return () => clearTimeout(timer)
  }, [done])

  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName || ''
      if (event.key.toLowerCase() === 'r' && !/INPUT|TEXTAREA|SELECT/.test(tag)) run()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [run])

  const setParam = (id, value) => setParams((previous) => ({ ...previous, [id]: value }))

  const handleDatasetChange = (event) => {
    setDatasetId(event.target.value)
    setResult(null)
    setOptimized(false)
    setDone(false)
    setProgress(0)
    setRunSource('demo')
  }

  const liveKpis = useMemo(() => {
    const map = {}
    for (const kpi of result?.kpis || []) map[kpi.id] = kpi
    return map
  }, [result])

  const kpis = useMemo(
    () =>
      KPI_META.map((meta) => {
        const live = liveKpis[meta.id]
        return {
          ...meta,
          value: live ? live.value : optimized ? meta.optimized : meta.initial,
          suffix: live?.suffix ?? meta.suffix,
          decimals: live?.decimals ?? meta.decimals,
          delta: live?.delta ?? (optimized ? meta.optimizedDelta : meta.initialDelta),
          down: live?.down ?? meta.down,
          seed: `${meta.id}-${live ? 'live' : optimized ? 'optimized' : 'initial'}`,
        }
      }),
    [liveKpis, optimized],
  )

  const activeDataset = datasets.find((item) => item.id === datasetId)
  const liveAllocations = result?.allocations?.length ? result.allocations : null
  const serviceRows = liveAllocations ?? result?.slices ?? activeDataset?.sliceDetails ?? []
  const serviceAllocated = Boolean(liveAllocations)
  const serviceBMax = result?.dataset?.bMax ?? activeDataset?.bMax
  const demandSegments = useMemo(() => {
    const slices = activeDataset?.sliceDetails
    if (!Array.isArray(slices) || !slices.length) return null
    const totals = {}
    for (const slice of slices) {
      const value = Number(slice.bandwidth) || 0
      totals[slice.technology] = (totals[slice.technology] || 0) + value
    }
    const total = Object.values(totals).reduce((sum, value) => sum + value, 0)
    if (total <= 0) return null
    const shares = Object.entries(totals).map(([label, value]) => ({
      label,
      value: +((value / total) * 100).toFixed(1),
    }))
    const diff = +(100 - shares.reduce((sum, share) => sum + share.value, 0)).toFixed(1)
    if (shares.length && diff !== 0) {
      shares[0].value = +(shares[0].value + diff).toFixed(1)
    }
    return shares
  }, [activeDataset])
  const donutSegments = result?.allocation?.technology?.length
    ? result.allocation.technology
    : demandSegments
  const donutValues = optimized ? [40, 24, 36] : [45, 30, 25]

  const objective =
    result?.objective != null
      ? Number(result.objective).toFixed(2)
      : optimized
        ? '0.68'
        : null
  const co2Reduction = result?.environment?.reductionPct
  const demoReduction = optimized ? -63.7 : null
  const effectiveReduction = co2Reduction ?? demoReduction
  const envBadge =
    effectiveReduction != null ? `${formatPct(effectiveReduction)} CO₂` : 'Awaiting run'
  const baselineKg = result?.environment?.baselineKg ?? (optimized ? 94.5 : null)
  const optimizedKg = result?.environment?.optimizedKg ?? (optimized ? 34.3 : null)
  const frontSize = result?.metrics?.frontSize
  const runtime = result?.metrics?.runtimeSec

  const backendTone =
    backend.status === 'online'
      ? 'emerald'
      : backend.status === 'checking'
        ? 'amber'
        : 'rose'
  const backendLabel =
    backend.status === 'online'
      ? 'Backend online'
      : backend.status === 'checking'
        ? 'Connecting'
        : 'Demo mode'
  const backendPill =
    backend.status === 'online'
      ? 'Live'
      : backend.status === 'checking'
        ? 'Checking'
        : 'Demo'

  return (
    <div className="moa-page space-y-6">
      <PageHeader
        icon={RadioTower}
        title="Command Center"
        subtitle="Steer the live 4G/5G deployment with the multi-objective MOA engine."
        badge={
          <Badge tone={backendTone} dot>
            {backendLabel}
          </Badge>
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="md"
              icon={RefreshCw}
              onClick={syncBackend}
              disabled={backend.status === 'checking'}
            >
              {backend.status === 'checking' ? 'Checking…' : 'Reconnect'}
            </Button>
            <Button
              variant="dark"
              size="md"
              iconRight={ArrowRight}
              onClick={() => navigate('/results')}
            >
              View results
            </Button>
          </>
        }
      />

      {/* Live optimization summary */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-[#0b1d36] to-[#182e52] px-5 py-5 shadow-[0_18px_40px_-24px_rgba(8,21,42,0.8)] sm:px-6 lg:px-7">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />
        <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
        <MoaCitySkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] w-full" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(8,21,42,0.72)_0%,rgba(8,21,42,0.32)_40%,rgba(8,21,42,0.04)_64%,transparent_82%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] text-blue-300">
              <Target className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-blue-300/90">
                Live multi-objective optimization
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">
                Smart 4G/5G network resource optimization
              </h2>
              <p className="mt-1 max-w-2xl text-[11.5px] leading-relaxed text-slate-400">
                Maximize performance and QoS while cutting spectrum use and CO₂ emissions. The
                Python MOMOA engine searches the Pareto front and recommends a balanced
                allocation.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <div className="hidden items-center gap-5 border-r border-white/10 pr-5 sm:flex">
              <div className="max-w-[160px]">
                <p className="text-[9px] uppercase tracking-wider text-slate-400">Dataset</p>
                <p className="mt-0.5 truncate text-[12px] font-bold text-white">
                  {activeDataset?.name ?? datasetId}
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-400">Pareto front</p>
                <p className="mt-0.5 text-sm font-bold text-white">{frontSize ?? '—'}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-400">Objective</p>
                <p className="mt-0.5 text-sm font-bold text-white">{objective ?? '—'}</p>
              </div>
            </div>
            <Button
              variant="white"
              size="md"
              icon={Rocket}
              onClick={run}
              loading={running}
              className="bg-white text-navy-900 hover:bg-blue-50"
            >
              {running ? 'Optimizing…' : 'Run MOA'}
            </Button>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, index) => (
          <MoaKpi key={kpi.id} {...kpi} delay={250 + index * 90} />
        ))}
      </section>

      {/* Topology · parameters · allocation */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-12">
        <div className="lg:col-span-2 xl:col-span-5">
          <MoaNetworkMap running={running} optimized={optimized} />
        </div>

        <Card className="flex h-full flex-col animate-fade-up xl:col-span-3">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </span>
                Optimization Parameters
              </span>
            }
            subtitle="MOMOA search configuration"
            action={
              <Badge tone={backendTone} dot>
                {backendPill}
              </Badge>
            }
          />

          <div className="flex flex-1 flex-col gap-4 p-5">
            {PARAMS.map((parameter) => {
              const value = params[parameter.id]
              const percent = ((value - parameter.min) / (parameter.max - parameter.min)) * 100
              return (
                <div key={parameter.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor={`moa-param-${parameter.id}`}
                      className="text-[11.5px] font-medium text-slate-600"
                    >
                      {parameter.label}
                    </label>
                    <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-brand-700 ring-1 ring-inset ring-brand-100">
                      {Math.round(value)}
                    </span>
                  </div>
                  <input
                    id={`moa-param-${parameter.id}`}
                    type="range"
                    min={parameter.min}
                    max={parameter.max}
                    step={parameter.step}
                    aria-label={parameter.label}
                    value={value}
                    style={{ '--range-progress': `${percent.toFixed(1)}%` }}
                    onChange={(event) => setParam(parameter.id, Number(event.target.value))}
                  />
                </div>
              )
            })}

            <div className="mt-auto space-y-2.5 pt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={classNames(
                    'h-full rounded-full transition-[width] duration-150',
                    done ? 'bg-emerald-500' : 'bg-brand-500',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <Button
                className="w-full"
                icon={done ? Check : Rocket}
                variant={done ? 'success' : 'primary'}
                loading={running}
                onClick={run}
                disabled={running}
              >
                {running ? 'Optimizing…' : done ? 'Optimization complete' : 'Run MOA'}
              </Button>
              <p className="text-center text-[10px] leading-relaxed text-slate-400">
                {backend.status === 'online'
                  ? 'Connected to the Python MOMOA engine'
                  : backend.status === 'checking'
                    ? 'Checking backend availability…'
                    : 'Backend offline — runs fall back to demo values'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="flex h-full flex-col animate-fade-up xl:col-span-4">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
                  <PieChart className="h-3.5 w-3.5" />
                </span>
                Resource Allocation
              </span>
            }
            subtitle="Bandwidth share by technology"
            action={
              <Badge tone="blue" dot>
                {donutSegments?.length ?? 3} bands
              </Badge>
            }
          />

          <MoaDonut values={donutValues} segments={donutSegments} />

          <div
            className={classNames(
              'mx-5 mb-5 flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-center text-[11px] font-medium',
              serviceAllocated
                ? 'border-emerald-200/70 bg-emerald-50/70 text-emerald-700'
                : 'border-slate-200/80 bg-slate-50/70 text-slate-500',
            )}
          >
            {serviceAllocated ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" />
                Optimal solution found · Backend · Objective{' '}
                <b className="font-bold">{objective ?? '—'}</b>
              </>
            ) : result ? (
              <>
                <Target className="h-3.5 w-3.5 shrink-0" />
                MOMOA run finished without a feasible allocation
              </>
            ) : optimized ? (
              <>
                <Target className="h-3.5 w-3.5 shrink-0" />
                Demo mode — demand mix shown, connect the backend for allocation
              </>
            ) : donutSegments ? (
              <>
                <Target className="h-3.5 w-3.5 shrink-0" />
                Demand mix — run MOA to optimize the allocation
              </>
            ) : (
              <>
                <Target className="h-3.5 w-3.5 shrink-0" />
                Awaiting run — launch the MOMOA engine
              </>
            )}
          </div>
        </Card>
      </section>

      {/* Services · zones · antennas */}
      <MoaServiceBandwidth
        rows={serviceRows}
        allocated={serviceAllocated}
        running={running}
        offline={backend.status === 'offline'}
        demo={optimized && runSource === 'demo'}
        bMax={serviceBMax}
      />

      {/* Problem overview · environmental impact */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="animate-fade-up xl:col-span-7">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                Problem Overview
              </span>
            }
            subtitle="Benchmark instance and optimization formulation"
            action={
              <select
                className="h-9 max-w-[230px] cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-700 shadow-sm outline-none transition hover:border-slate-300 focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10"
                value={datasetId}
                onChange={handleDatasetChange}
                disabled={running}
                aria-label="Benchmark dataset"
                title={activeDataset ? `${activeDataset.slices} slices` : 'Benchmark dataset'}
              >
                {datasets.map((dataset) => (
                  <option key={dataset.id} value={dataset.id}>
                    {dataset.name}
                  </option>
                ))}
              </select>
            }
          />

          <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_235px]">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-xs sm:grid-cols-[118px_minmax(0,1fr)]">
              {[
                ['Domain', 'Telecommunications (4G/5G)'],
                ['Benchmark', activeDataset?.name ?? datasetId],
                ['Slices', activeDataset?.slices != null ? `${activeDataset.slices} network slices` : '—'],
                ['Algorithm', 'Multi-Objective MOA (MOMOA)'],
                ['Constraints', 'QoS floor · bandwidth cap · energy budget'],
                ['Output', 'Per-slice allocation + Pareto front'],
              ].map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="flex items-center gap-1.5 text-slate-400">
                    <span className="h-1 w-1 rounded-full bg-brand-500" />
                    {label}
                  </dt>
                  <dd className="font-medium text-slate-700">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
                <RadioTower className="h-4 w-4" />
              </span>
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-500">
                Allocate network resources{' '}
                <span className="font-semibold text-slate-700">efficiently</span> while minimizing
                energy consumption and respecting environmental constraints.
              </p>
            </div>
          </div>
        </Card>

        <Card className="animate-fade-up xl:col-span-5">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                  <Leaf className="h-3.5 w-3.5" />
                </span>
                Environmental Impact
              </span>
            }
            subtitle="CO₂ emissions against the full-allocation baseline"
            action={
              <Badge tone={co2Reduction != null ? 'emerald' : 'slate'} dot>
                {envBadge}
              </Badge>
            }
          />

          <div className="p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  Baseline
                </p>
                <p className="mt-1 font-display text-lg font-bold text-slate-900">
                  {baselineKg != null
                    ? formatNumber(baselineKg, { maximumFractionDigits: 1 })
                    : '—'}{' '}
                  <span className="text-[10px] font-medium text-slate-400">kg/h</span>
                </p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-600/80">
                  Optimized
                </p>
                <p className="mt-1 font-display text-lg font-bold text-emerald-700">
                  {optimizedKg != null
                    ? formatNumber(optimizedKg, { maximumFractionDigits: 1 })
                    : '—'}{' '}
                  <span className="text-[10px] font-medium text-emerald-600/70">kg/h</span>
                </p>
              </div>
            </div>

            <div className="mt-3 h-[170px]">
              <MoaEnvChart
                optimized={optimized}
                reductionLabel={formatPct(effectiveReduction)}
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Optimized trajectory
              </span>
              <span className="text-[10px] text-slate-400">
                {result
                  ? 'Live backend result'
                  : optimized
                    ? 'Demo fallback values'
                    : 'Awaiting MOMOA run'}
                {result && Number.isFinite(runtime) ? ` · ${runtime.toFixed(2)} s` : ''}
              </span>
            </div>
          </div>
        </Card>
      </section>
    </div>
  )
}
