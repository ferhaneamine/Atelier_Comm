import { useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CirclePause,
  CirclePlay,
  Clock3,
  Cpu,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Info,
  IterationCcw,
  Layers,
  Leaf,
  MessageSquareText,
  Pause,
  Play,
  RadioTower,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sigma,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { algorithmPhases, demoConvergence } from '../data/mockData'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Card, CardHeader } from '../components/ui/Card'
import ProgressBar from '../components/ui/ProgressBar'
import ChartTooltip from '../components/ui/ChartTooltip'
import { classNames, formatNumber } from '../utils/formatters'

const phaseIcons = {
  graduation: GraduationCap,
  message: MessageSquareText,
  heart: HeartHandshake,
}

const phaseStyles = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 ring-blue-100',
    number: 'text-blue-200',
    bar: 'from-blue-500 to-cyan-400',
    dot: 'bg-blue-500',
    chip: 'bg-blue-50 text-blue-700',
  },
  violet: {
    icon: 'bg-violet-50 text-violet-600 ring-violet-100',
    number: 'text-violet-200',
    bar: 'from-violet-500 to-fuchsia-400',
    dot: 'bg-violet-500',
    chip: 'bg-violet-50 text-violet-700',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    number: 'text-emerald-200',
    bar: 'from-emerald-500 to-teal-400',
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-50 text-emerald-700',
  },
}

function formatElapsed(seconds) {
  const value = Math.max(0, Math.floor(seconds || 0))
  const minutes = Math.floor(value / 60)
  const remaining = value % 60
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}

function ExecutionMetric({ label, value, suffix, icon: Icon, tone = 'slate', pulse = false }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    slate: 'bg-slate-100 text-slate-500',
  }
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
      <div className="flex items-center justify-between">
        <p className="text-[9px] font-bold uppercase tracking-[0.11em] text-slate-400">{label}</p>
        <span className={classNames('flex h-6 w-6 items-center justify-center rounded-md', tones[tone])}>
          <Icon className={classNames('h-3 w-3', pulse && 'animate-pulse-soft')} />
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-[22px] font-bold leading-none tracking-tight text-slate-950">{value}</span>
        {suffix && <span className="text-[9.5px] font-medium text-slate-400">{suffix}</span>}
      </div>
    </div>
  )
}

function PhaseCard({ phase }) {
  const Icon = phaseIcons[phase.icon]
  const styles = phaseStyles[phase.color]
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-float">
      <div className={classNames('absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r', styles.bar)} />
      <div className="flex items-start justify-between">
        <span
          className={classNames(
            'flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset',
            styles.icon,
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <span className="font-display text-2xl font-extrabold tracking-tight text-slate-100">
          {phase.number}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <h3 className="font-display text-[15px] font-bold text-slate-900">{phase.title}</h3>
        <ChevronRight className="h-3 w-3 text-slate-300" />
      </div>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400">
        {phase.tagline}
      </p>
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{phase.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className={classNames('rounded-md px-2 py-1 text-[9px] font-bold', styles.chip)}>
          {phase.stat}
        </span>
        <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-400">
          <span className={classNames('h-1.5 w-1.5 rounded-full', styles.dot)} />
          Phase {phase.number}
        </span>
      </div>
    </div>
  )
}

export default function MOAAlgorithm() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    optimization,
    config,
    areas,
    startOptimization,
    pauseOptimization,
    resetOptimization,
  } = useApp()

  useEffect(() => {
    if (location.state?.autoStart) {
      startOptimization()
      navigate(location.pathname, { replace: true, state: {} })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isPreview = optimization.convergence.length < 2
  const chartData = isPreview ? demoConvergence : optimization.convergence
  const progress = optimization.maxIterations
    ? Math.min(100, (optimization.currentIteration / optimization.maxIterations) * 100)
    : 0
  const runConfig = optimization.config || config
  const statusLabel = {
    idle: 'Idle',
    running: 'Running',
    paused: 'Paused',
    completed: 'Completed',
  }[optimization.status]
  const targetBest = optimization.targetBest || 94.6
  const fitnessGain =
    optimization.bestFitness - (optimization.startFitness || optimization.bestFitness)
  const averageQuality = useMemo(() => {
    if (!areas?.length) return 81.4
    return areas.reduce((sum, area) => sum + Number(area.quality || 0), 0) / areas.length
  }, [areas])
  const bestFitness = optimization.status === 'idle' ? averageQuality : optimization.bestFitness
  const statusTone =
    optimization.status === 'completed'
      ? 'emerald'
      : optimization.status === 'running'
        ? 'violet'
        : optimization.status === 'paused'
          ? 'amber'
          : 'slate'

  const handleStart = () => {
    startOptimization()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mother Optimization Algorithm"
        subtitle="Understand how NETOPTIM uses the MOA metaheuristic to discover a better 4G/5G network deployment."
        badge={<Badge tone="violet">Educational overview</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={Sigma} onClick={() => navigate('/model')}>
              Mathematical model
            </Button>
            <Button
              icon={optimization.status === 'running' ? Layers : Play}
              onClick={() => navigate('/optimization')}
              variant="outline"
            >
              Configure a run
            </Button>
          </>
        }
      />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-[#0b1c35] to-[#1b2d54] p-6 shadow-[0_26px_56px_-28px_rgba(8,21,42,0.85)] sm:p-7">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30" />
        <div className="pointer-events-none absolute -left-20 top-1/2 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 -top-20 h-60 w-60 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-violet-300">
                <BrainCircuit className="h-3.5 w-3.5" />
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-300/80">
                Population-based metaheuristic
              </span>
            </div>
            <h2 className="mt-4 max-w-xl text-balance text-2xl font-bold leading-tight tracking-[-0.035em] text-white sm:text-[27px]">
              Inspired by maternal care. Applied to network planning.
            </h2>
            <p className="mt-2.5 max-w-xl text-[12px] leading-relaxed text-slate-400">
              MOA guides a population of candidate deployment plans through education, advice and
              upbringing phases. Each candidate balances quality, energy and environmental impact
              until a strong, feasible 4G/5G configuration emerges.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { icon: Layers, label: '3 search phases' },
                { icon: ShieldCheck, label: 'Constrained optimization' },
                { icon: RadioTower, label: 'Discrete 4G / 5G choices' },
              ].map((item) => (
                <span
                  key={item.label}
                  className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.045] px-2.5 py-1.5 text-[9.5px] font-medium text-slate-300"
                >
                  <item.icon className="h-3 w-3 text-blue-300" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto hidden h-[235px] w-full max-w-[350px] sm:block">
            <div className="absolute left-1/2 top-1/2 h-[205px] w-[205px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10" />
            <div className="absolute left-1/2 top-1/2 h-[145px] w-[145px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.08]" />
            <div className="absolute left-1/2 top-1/2 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-blue-500/20 to-violet-600/25 shadow-[0_0_40px_rgba(99,102,241,0.25)] backdrop-blur">
              <BrainCircuit className="h-6 w-6 text-blue-200" />
              <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.14em] text-slate-300">
                MOA
              </span>
            </div>
            {[
              {
                icon: GraduationCap,
                label: 'Education',
                className: 'left-1/2 top-0 -translate-x-1/2',
                color: 'text-blue-300 bg-blue-500/15',
              },
              {
                icon: MessageSquareText,
                label: 'Advice',
                className: 'bottom-1 left-0',
                color: 'text-violet-300 bg-violet-500/15',
              },
              {
                icon: HeartHandshake,
                label: 'Upbringing',
                className: 'bottom-1 right-0',
                color: 'text-emerald-300 bg-emerald-500/15',
              },
            ].map((node) => (
              <div
                key={node.label}
                className={classNames('absolute flex items-center gap-2 rounded-xl border border-white/[0.08] bg-navy-900/80 p-2 pr-3 backdrop-blur', node.className)}
              >
                <span className={classNames('flex h-7 w-7 items-center justify-center rounded-lg', node.color)}>
                  <node.icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[9.5px] font-semibold text-slate-200">{node.label}</span>
              </div>
            ))}
            <div className="absolute bottom-[68px] left-1/2 -translate-x-1/2 rounded-full border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[7.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Iterate to convergence
            </div>
          </div>
        </div>
      </div>

      {/* Three phases */}
      <div>
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">The algorithm</p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900">Three cooperating phases</h2>
          </div>
          <p className="max-w-md text-[10.5px] leading-relaxed text-slate-400">
            Each phase balances exploration of new deployment choices with exploitation of the
            strongest configuration found so far.
          </p>
        </div>
        <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {algorithmPhases.map((phase, index) => (
            <div key={phase.id} className="contents">
              <PhaseCard phase={phase} />
              {index < algorithmPhases.length - 1 && (
                <div className="hidden items-center justify-center lg:flex">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-300 shadow-sm">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Flow diagram */}
      <Card className="overflow-hidden">
        <CardHeader
          title="How the algorithm progresses"
          subtitle="Each iteration evaluates a population of complete network deployment plans."
          action={<Badge tone="violet" icon={RefreshCw}>Iterative loop</Badge>}
        />
        <div className="p-5">
          <div className="overflow-x-auto pb-1">
            <div className="flex min-w-[800px] items-stretch gap-1.5">
              {[
                {
                  label: 'Initialize',
                  detail: 'Generate candidate 4G/5G plans',
                  icon: Sparkles,
                  tone: 'blue',
                },
                {
                  label: 'Evaluate',
                  detail: 'Quality · energy · environment',
                  icon: ShieldCheck,
                  tone: 'emerald',
                },
                {
                  label: 'Education',
                  detail: 'Explore from the best plan',
                  icon: GraduationCap,
                  tone: 'blue',
                },
                {
                  label: 'Advice',
                  detail: 'Intensify promising regions',
                  icon: MessageSquareText,
                  tone: 'violet',
                },
                {
                  label: 'Upbringing',
                  detail: 'Repair weak candidates',
                  icon: HeartHandshake,
                  tone: 'emerald',
                },
                {
                  label: 'Converge',
                  detail: 'Keep global best solution',
                  icon: BrainCircuit,
                  tone: 'violet',
                },
              ].map((node, index, array) => {
                const Icon = node.icon
                const tone = {
                  blue: 'bg-blue-50 text-blue-600 border-blue-100',
                  violet: 'bg-violet-50 text-violet-600 border-violet-100',
                  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                }[node.tone]
                return (
                  <div key={node.label} className="contents">
                    <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
                      <span className={classNames('flex h-8 w-8 items-center justify-center rounded-lg border', tone)}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <p className="mt-2.5 text-[10.5px] font-bold text-slate-800">{node.label}</p>
                      <p className="mt-0.5 text-[8.5px] leading-snug text-slate-400">{node.detail}</p>
                    </div>
                    {index < array.length - 1 && (
                      <div className="flex w-5 shrink-0 items-center justify-center text-slate-300">
                        <ArrowRight className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 rounded-lg border border-violet-100 bg-violet-50/50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[9.5px] text-violet-900/80">
              <IterationCcw className="h-3.5 w-3.5 text-violet-600" />
              The education → advice → upbringing loop repeats until the iteration limit or early
              stopping criterion is reached.
            </p>
            <span className="font-mono text-[8.5px] font-semibold text-violet-500">
              while iter &lt; maxIterations
            </span>
          </div>
        </div>
      </Card>

      {/* Execution */}
      <div>
        <div className="mb-3 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Execution</p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900">Optimization execution</h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="amber" dot>
              Frontend simulation
            </Badge>
            <Badge tone={statusTone} dot>
              {statusLabel}
            </Badge>
          </div>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="overflow-hidden">
            <CardHeader
              title="Convergence monitor"
              subtitle={
                isPreview
                  ? 'Reference preview — start a run to stream live fitness values.'
                  : `Best fitness is improving across ${optimization.currentIteration} of ${optimization.maxIterations} iterations.`
              }
              action={
                <div className="flex items-center gap-3">
                  <span className="hidden items-center gap-1.5 text-[9.5px] font-medium text-slate-500 sm:flex">
                    <span className="h-2 w-2 rounded-full bg-blue-500" /> Best fitness
                  </span>
                  <span className="hidden items-center gap-1.5 text-[9.5px] font-medium text-slate-500 sm:flex">
                    <span className="h-2 w-2 rounded-full bg-slate-400" /> Population avg.
                  </span>
                  {isPreview && <Badge tone="amber">Preview</Badge>}
                </div>
              }
            />
            <div className="p-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ExecutionMetric
                  label="Iteration"
                  value={`${optimization.currentIteration}`}
                  suffix={`/ ${optimization.maxIterations}`}
                  icon={IterationCcw}
                  tone="blue"
                  pulse={optimization.status === 'running'}
                />
                <ExecutionMetric
                  label="Best fitness"
                  value={Number(bestFitness).toFixed(1)}
                  suffix="/ 100"
                  icon={Sparkles}
                  tone="violet"
                />
                <ExecutionMetric
                  label="Population"
                  value={optimization.populationSize}
                  suffix="candidates"
                  icon={Users}
                  tone="emerald"
                />
                <ExecutionMetric
                  label="Elapsed"
                  value={formatElapsed(optimization.elapsedSeconds)}
                  suffix="mm:ss"
                  icon={Clock3}
                  tone="amber"
                />
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-slate-600">Execution progress</span>
                  <span className="font-bold text-slate-800">
                    {progress.toFixed(0)}%
                    <span className="ml-1.5 font-medium text-slate-400">
                      {optimization.currentIteration} / {optimization.maxIterations}
                    </span>
                  </span>
                </div>
                <ProgressBar
                  value={progress}
                  tone={optimization.status === 'completed' ? 'emerald' : 'gradient'}
                  size="md"
                  animated={optimization.status === 'running'}
                />
              </div>

              <div className="mt-5 h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 15, left: 0, bottom: 2 }}>
                    <defs>
                      <linearGradient id="fitnessGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="iteration"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                      tickFormatter={(value) => `${value}`}
                      minTickGap={28}
                    />
                    <YAxis
                      domain={[70, 100]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                      width={42}
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          labelPrefix="Iteration "
                          formatter={(value) => Number(value).toFixed(1)}
                        />
                      }
                    />
                    <ReferenceLine
                      y={targetBest}
                      stroke="#10b981"
                      strokeDasharray="5 4"
                      strokeWidth={1.2}
                      label={{
                        value: 'Target',
                        position: 'insideTopRight',
                        fontSize: 8,
                        fill: '#10b981',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="best"
                      name="Best fitness"
                      stroke="#2563eb"
                      strokeWidth={2.3}
                      fill="url(#fitnessGradient)"
                      animationDuration={500}
                    />
                    <Line
                      type="monotone"
                      dataKey="average"
                      name="Population avg."
                      stroke="#94a3b8"
                      strokeWidth={1.4}
                      strokeDasharray="4 4"
                      dot={false}
                      animationDuration={500}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                    <span className="h-2 w-2 rounded-sm bg-blue-500" /> Best fitness
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                    <span className="h-2 w-2 rounded-sm bg-slate-400" /> Population average
                  </span>
                  <span className="hidden items-center gap-1.5 text-[10px] font-medium text-emerald-600 sm:flex">
                    <span className="h-px w-4 border-t border-dashed border-emerald-500" /> Target
                  </span>
                </div>
                <span className="text-[9.5px] text-slate-400">
                  Fitness = weighted quality − constraint penalties
                </span>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="overflow-hidden">
              <CardHeader
                title="Execution control"
                subtitle="Local simulation engine"
                action={
                  <span
                    className={classNames(
                      'flex h-2 w-2 rounded-full',
                      optimization.status === 'running'
                        ? 'animate-pulse-soft bg-violet-500'
                        : optimization.status === 'completed'
                          ? 'bg-emerald-500'
                          : optimization.status === 'paused'
                            ? 'bg-amber-500'
                            : 'bg-slate-300',
                    )}
                  />
                }
              />
              <div className="p-4">
                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
                  <div>
                    <p className="text-[8.5px] font-bold uppercase tracking-wider text-slate-400">
                      Engine status
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold text-slate-800">
                      {optimization.status === 'running'
                        ? 'Optimizing population…'
                        : optimization.status === 'paused'
                          ? 'Awaiting resume'
                          : optimization.status === 'completed'
                            ? 'Run completed'
                            : 'Ready to start'}
                    </p>
                  </div>
                  <Badge tone={statusTone} dot>
                    {statusLabel}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2">
                  {optimization.status === 'running' ? (
                    <>
                      <Button
                        variant="secondary"
                        size="lg"
                        className="w-full border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                        icon={Pause}
                        onClick={pauseOptimization}
                      >
                        Pause simulation
                      </Button>
                      <Button variant="ghost" size="sm" className="w-full" icon={RotateCcw} onClick={resetOptimization}>
                        Reset run
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="lg"
                        className="w-full"
                        icon={optimization.status === 'completed' ? RefreshCw : Play}
                        onClick={handleStart}
                      >
                        {optimization.status === 'paused'
                          ? 'Resume simulation'
                          : optimization.status === 'completed'
                            ? 'Run again'
                            : 'Start simulation'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        icon={RotateCcw}
                        onClick={resetOptimization}
                        disabled={optimization.status === 'idle'}
                      >
                        Reset
                      </Button>
                    </>
                  )}
                </div>

                {optimization.status === 'completed' && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <p className="text-[10.5px] font-bold text-emerald-800">Optimization complete</p>
                    </div>
                    <p className="mt-1 text-[9.5px] leading-relaxed text-emerald-700/80">
                      Best fitness reached {optimization.bestFitness}. A demo deployment plan is
                      ready for review.
                    </p>
                    <Button
                      variant="success"
                      size="sm"
                      className="mt-2.5 w-full"
                      iconRight={ArrowRight}
                      onClick={() => navigate('/results')}
                    >
                      View demo results
                    </Button>
                  </div>
                )}

                <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/70 p-2.5">
                  <Info className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
                  <p className="text-[9px] leading-relaxed text-amber-800/80">
                    Pause is available in the local demo. Real backend pause support depends on the
                    Python execution contract.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-800">Run parameters</p>
                <Badge tone="violet">MOA</Badge>
              </div>
              <div className="mt-3 space-y-2">
                {[
                  { icon: Users, label: 'Population', value: runConfig.populationSize },
                  { icon: IterationCcw, label: 'Iterations', value: runConfig.maxIterations },
                  { icon: Cpu, label: 'Resource budget', value: `${runConfig.resourceBudget} units` },
                  {
                    icon: Zap,
                    label: 'Energy ceiling',
                    value: `${runConfig.maxEnergyConsumption} MWh`,
                  },
                  {
                    icon: Leaf,
                    label: 'Environmental budget',
                    value: `${runConfig.maxEnvironmentalImpact} tCO₂e`,
                  },
                  {
                    icon: ShieldCheck,
                    label: 'Quality floor',
                    value: `${runConfig.minNetworkQuality} / 100`,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 py-0.5">
                    <span className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                      <item.icon className="h-3 w-3 text-slate-400" />
                      {item.label}
                    </span>
                    <span className="text-[9.5px] font-semibold text-slate-700">{item.value}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/optimization')}
                className="mt-3 flex w-full items-center justify-between rounded-lg border border-slate-200 px-2.5 py-2 text-[9.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Edit configuration
                <ChevronRight className="h-3 w-3" />
              </button>
            </Card>

            <div className="rounded-xl border border-amber-200/70 bg-gradient-to-br from-amber-50 to-orange-50/40 p-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-amber-600" />
                <p className="text-[10.5px] font-bold text-amber-900">Simulated data</p>
              </div>
              <p className="mt-1.5 text-[9.5px] leading-relaxed text-amber-800/80">
                Fitness values, iterations and convergence shown here are generated by the frontend
                for demonstration. They are not MOA backend results. Actual runs will use{' '}
                <span className="font-mono text-[8.5px]">GET /api/optimization/status</span>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Educational footer CTA */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <BookOpen className="h-[18px] w-[18px]" />
          </span>
          <div>
            <p className="font-display text-[13px] font-bold text-slate-900">
              Need to explain the formulation?
            </p>
            <p className="mt-0.5 max-w-xl text-[10.5px] leading-relaxed text-slate-500">
              The mathematical model page presents the objective function, decision variables,
              constraints and knapsack analogy in a professor-friendly format.
            </p>
          </div>
        </div>
        <Button variant="outline" icon={Sigma} onClick={() => navigate('/model')}>
          Open mathematical model
        </Button>
      </div>
    </div>
  )
}
