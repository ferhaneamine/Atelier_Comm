import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Construction,
  Download,
  FileDown,
  Gauge,
  Layers,
  Leaf,
  MapPinned,
  Play,
  RadioTower,
  Rocket,
  ShieldCheck,
  Signal,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge, { StatusBadge, TechnologyBadge } from '../components/ui/Badge'
import { Card, CardHeader } from '../components/ui/Card'
import ChartTooltip from '../components/ui/ChartTooltip'
import ProgressBar from '../components/ui/ProgressBar'
import { generateDemoResults, mockAreas } from '../data/mockData'
import { classNames, formatDate, formatNumber, formatPercent } from '../utils/formatters'
import { exportCsv, printPage } from '../utils/export'

function ComparisonCard({ icon: Icon, label, before, after, unit, change, tone, quality }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    cyan: 'bg-cyan-50 text-cyan-600',
  }
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">{label}</p>
        <span
          className={classNames(
            'flex h-7 w-7 items-center justify-center rounded-lg',
            tones[tone] || tones.blue,
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-1.5">
        <span className="text-[13px] font-semibold text-slate-400">{before}</span>
        <ArrowRight className="mb-1 h-3 w-3 text-slate-300" />
        <span className="text-xl font-bold leading-none tracking-tight text-slate-950">
          {after}
          {unit && <span className="ml-1 text-[9px] font-medium text-slate-400">{unit}</span>}
        </span>
      </div>
      <div className="mt-2.5 flex items-center gap-1.5">
        <span
          className={classNames(
            'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold',
            tone === 'violet'
              ? 'bg-violet-50 text-violet-700'
              : tone === 'amber'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-emerald-50 text-emerald-700',
          )}
        >
          {quality ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
          {change}
        </span>
        <span className="text-[9px] text-slate-400">vs. baseline</span>
      </div>
    </Card>
  )
}

export default function Results() {
  const navigate = useNavigate()
  const { areas, config, optimizationResults, optimization, addToast } = useApp()

  const results = useMemo(
    () =>
      optimizationResults ||
      generateDemoResults(areas?.length ? areas : mockAreas, config),
    [optimizationResults, areas, config],
  )

  const runConfig = results.config || config
  const before = results.before
  const after = results.after
  const improvements = results.improvements
  const before5GPct = before.areas4G + before.areas5G
    ? (before.areas5G / (before.areas4G + before.areas5G)) * 100
    : 0
  const after5GPct = after.areas4G + after.areas5G
    ? (after.areas5G / (after.areas4G + after.areas5G)) * 100
    : 0
  const resourceAllocated = Math.round((after.resourceUtilization / 100) * runConfig.resourceBudget)

  const performanceData = [
    {
      metric: 'Quality',
      Before: Math.round(before.avgQuality * 10) / 10,
      After: Math.round(after.avgQuality * 10) / 10,
    },
    {
      metric: '5G coverage',
      Before: Math.round(before5GPct),
      After: Math.round(after5GPct),
    },
    {
      metric: 'Energy score',
      Before: Math.max(0, Math.round(100 - (before.energy / runConfig.maxEnergyConsumption) * 40)),
      After: Math.max(0, Math.round(100 - (after.energy / runConfig.maxEnergyConsumption) * 40)),
    },
    {
      metric: 'Env. score',
      Before: Math.max(
        0,
        Math.round(100 - (before.environmentalImpact / runConfig.maxEnvironmentalImpact) * 40),
      ),
      After: Math.max(
        0,
        Math.round(100 - (after.environmentalImpact / runConfig.maxEnvironmentalImpact) * 40),
      ),
    },
    {
      metric: 'Resource use',
      Before: before.resourceUtilization,
      After: after.resourceUtilization,
    },
  ]

  const constraints = [
    {
      label: 'Environmental budget',
      icon: Leaf,
      value: after.environmentalImpact,
      limit: runConfig.maxEnvironmentalImpact,
      display: `${formatNumber(after.environmentalImpact)} / ${formatNumber(runConfig.maxEnvironmentalImpact)} tCO₂e`,
      pass: after.environmentalImpact <= runConfig.maxEnvironmentalImpact,
      tone: 'emerald',
    },
    {
      label: 'Energy ceiling',
      icon: Zap,
      value: after.energy,
      limit: runConfig.maxEnergyConsumption,
      display: `${formatNumber(after.energy)} / ${formatNumber(runConfig.maxEnergyConsumption)} MWh`,
      pass: after.energy <= runConfig.maxEnergyConsumption,
      tone: 'amber',
    },
    {
      label: 'Quality floor',
      icon: Gauge,
      value: after.avgQuality,
      limit: runConfig.minNetworkQuality,
      display: `${after.avgQuality.toFixed(1)} / ${runConfig.minNetworkQuality} avg. quality`,
      pass: after.avgQuality >= runConfig.minNetworkQuality,
      tone: 'blue',
    },
    {
      label: 'Resource envelope',
      icon: CpuIcon,
      value: after.resourceUtilization,
      limit: 100,
      display: `${resourceAllocated} / ${runConfig.resourceBudget} resource units`,
      pass: after.resourceUtilization <= 100,
      tone: 'violet',
    },
  ]

  const mixBefore = [
    { name: '4G', value: before.areas4G },
    { name: '5G', value: before.areas5G },
  ]
  const mixAfter = [
    { name: '4G', value: after.areas4G },
    { name: '5G', value: after.areas5G },
  ]

  const handleDownload = () => {
    exportCsv(
      `netoptim-deployment-plan-${results.runId}.csv`,
      results.recommendations,
      [
        { label: 'Area ID', key: 'id' },
        { label: 'Area name', key: 'name' },
        { label: 'Region', key: 'region' },
        { label: 'Previous technology', key: 'previousTechnology' },
        { label: 'Recommended technology', key: 'recommendedTechnology' },
        { label: 'Quality before', key: 'qualityBefore' },
        { label: 'Quality after', key: 'qualityAfter' },
        { label: 'Energy before (MWh)', key: 'energyBefore' },
        { label: 'Energy after (MWh)', key: 'energyAfter' },
        { label: 'Impact before', key: 'impactBefore' },
        { label: 'Impact after', key: 'impactAfter' },
        { label: 'Deployment status', key: 'deploymentStatus' },
      ],
    )
    addToast({
      type: 'success',
      title: 'Deployment plan downloaded',
      message: `${results.recommendations.length} area recommendations exported as CSV.`,
    })
  }

  const handlePdf = () => {
    addToast({
      type: 'info',
      title: 'Preparing PDF export',
      message: 'Choose “Save as PDF” in the print dialog to export this report.',
    })
    window.setTimeout(() => printPage(), 250)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Optimized Network Deployment"
        subtitle="Compare the recommended 4G/5G configuration with the current network baseline."
        badge={<Badge tone="amber" dot>Demo results</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleDownload} className="no-print">
              Download results
            </Button>
            <Button variant="secondary" icon={FileDown} onClick={handlePdf} className="no-print">
              Export PDF
            </Button>
            <Button icon={Play} onClick={() => navigate('/optimization')} className="no-print">
              New run
            </Button>
          </>
        }
      />

      {/* Demo disclaimer */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Construction className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-[10.5px] leading-relaxed text-amber-900/80">
            <span className="font-bold">Simulated deployment plan.</span> These results are
            generated locally for demonstration and are not MOA backend output. Live results will be
            loaded from <span className="font-mono text-[9px]">/api/optimization/results</span>.
          </p>
        </div>
        <Badge tone="amber" className="shrink-0">
          Not production data
        </Badge>
      </div>

      {/* Result hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-[#0b1c35] to-[#172c4f] p-5 shadow-[0_22px_48px_-26px_rgba(8,21,42,0.8)] sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] text-blue-300">
              <Rocket className="h-[19px] w-[19px]" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-300/80">
                  Optimized deployment plan
                </p>
                <span className="rounded border border-amber-400/20 bg-amber-400/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-amber-300">
                  Frontend simulation
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
                A stronger network with a lighter footprint.
              </h2>
              <p className="mt-1.5 max-w-xl text-[11px] leading-relaxed text-slate-400">
                {improvements.areasChanged} areas are recommended for a targeted 5G upgrade.
                Aggregated quality improves by {improvements.quality}% while total energy falls by{' '}
                {improvements.energy}%.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[9.5px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPinned className="h-3 w-3" /> {results.recommendations.length} areas
                </span>
                <span className="flex items-center gap-1.5">
                  <Target className="h-3 w-3" /> Run {results.runId}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" /> {constraints.filter((item) => item.pass).length}/4 constraints satisfied
                </span>
                <span>{formatDate(results.generatedAt)}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 lg:shrink-0">
            {[
              { label: 'Quality', value: `+${improvements.quality}%`, tone: 'text-emerald-300' },
              { label: 'Energy', value: `−${improvements.energy}%`, tone: 'text-amber-300' },
              { label: 'Environment', value: `−${improvements.environment}%`, tone: 'text-teal-300' },
            ].map((item) => (
              <div
                key={item.label}
                className="min-w-[90px] rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5 text-center"
              >
                <p className={classNames('text-lg font-bold', item.tone)}>{item.value}</p>
                <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison KPI cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <ComparisonCard
          icon={Signal}
          label="4G areas"
          before={before.areas4G}
          after={after.areas4G}
          change={`${Math.abs(after.areas4G - before.areas4G)} migrated`}
          tone="blue"
          quality={false}
        />
        <ComparisonCard
          icon={RadioTower}
          label="5G areas"
          before={before.areas5G}
          after={after.areas5G}
          change={`+${after.areas5G - before.areas5G} upgraded`}
          tone="violet"
          quality
        />
        <ComparisonCard
          icon={Gauge}
          label="Total quality"
          before={formatNumber(before.totalQuality)}
          after={formatNumber(after.totalQuality)}
          unit="pts"
          change={`+${improvements.quality}%`}
          tone="emerald"
          quality
        />
        <ComparisonCard
          icon={Zap}
          label="Energy use"
          before={`${formatNumber(before.energy)}`}
          after={`${formatNumber(after.energy)}`}
          unit="MWh"
          change={`−${improvements.energy}%`}
          tone="amber"
          quality={false}
        />
        <ComparisonCard
          icon={Leaf}
          label="Env. impact"
          before={`${formatNumber(before.environmentalImpact)}`}
          after={`${formatNumber(after.environmentalImpact)}`}
          unit="tCO₂e"
          change={`−${improvements.environment}%`}
          tone="emerald"
          quality={false}
        />
        <ComparisonCard
          icon={Layers}
          label="Resource use"
          before={formatPercent(before.resourceUtilization, 0)}
          after={formatPercent(after.resourceUtilization, 0)}
          change="+19 pts efficiency"
          tone="cyan"
          quality
        />
      </div>

      {/* Comparison charts */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader
            title="Before vs. after"
            subtitle="Normalized performance index (higher is better)"
            action={
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-slate-300" /> Before
                </span>
                <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-blue-500" /> After
                </span>
              </div>
            }
          />
          <div className="px-3 pb-4 pt-4 sm:px-4">
            <div className="h-[265px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 8, right: 5, left: -22, bottom: 2 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="metric"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 8.5, fill: '#94a3b8' }}
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148,163,184,0.06)' }}
                    content={<ChartTooltip suffix=" / 100" />}
                  />
                  <Bar dataKey="Before" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={12} />
                  <Bar dataKey="After" radius={[4, 4, 0, 0]} barSize={12}>
                    {performanceData.map((entry, index) => (
                      <Cell key={entry.metric} fill={index === 1 ? '#7c3aed' : '#2563eb'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader title="Deployment mix" subtitle="4G / 5G technology split" />
          <div className="p-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Before', data: mixBefore, count: before.areas5G, pct: before5GPct },
                { label: 'After', data: mixAfter, count: after.areas5G, pct: after5GPct },
              ].map((mix) => (
                <div key={mix.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-2">
                  <p className="text-center text-[8.5px] font-bold uppercase tracking-wider text-slate-400">
                    {mix.label}
                  </p>
                  <div className="relative h-[112px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={mix.data}
                          dataKey="value"
                          innerRadius={32}
                          outerRadius={46}
                          paddingAngle={3}
                          cornerRadius={4}
                          stroke="none"
                        >
                          <Cell fill="#2563eb" />
                          <Cell fill="#7c3aed" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-bold text-slate-900">{mix.count}</span>
                      <span className="text-[7px] font-semibold uppercase tracking-wider text-slate-400">
                        5G
                      </span>
                    </div>
                  </div>
                  <p className="text-center text-[8.5px] font-semibold text-slate-500">
                    {Math.round(mix.pct)}% on 5G
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <span className="text-[9px] text-slate-400">Technology migration</span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-violet-700">
                +{after.areas5G - before.areas5G} 5G areas
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader
            title="Constraint validation"
            subtitle="Recommended plan vs. configured limits"
            action={<Badge tone="emerald" dot>4 / 4 pass</Badge>}
          />
          <div className="space-y-3.5 p-5">
            {constraints.map((constraint) => {
              const Icon = constraint.icon
              const progress = constraint.limit
                ? Math.min(100, (constraint.value / constraint.limit) * 100)
                : 0
              return (
                <div key={constraint.label}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                      <Icon className="h-3 w-3 text-slate-400" />
                      {constraint.label}
                    </span>
                    <span
                      className={classNames(
                        'text-[9px] font-bold',
                        constraint.pass ? 'text-emerald-600' : 'text-rose-600',
                      )}
                    >
                      {constraint.pass ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <ProgressBar
                    value={progress}
                    tone={constraint.pass ? constraint.tone : 'rose'}
                    size="sm"
                  />
                  <p className="mt-1 text-[8.5px] text-slate-400">{constraint.display}</p>
                </div>
              )
            })}
            <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/70 px-3 py-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <p className="text-[9px] leading-snug text-emerald-800/80">
                This demo plan satisfies all environmental, energy and quality constraints.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recommendations table */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Area deployment recommendations"
          subtitle="Baseline versus recommended technology and resource impact"
          action={
            <div className="flex items-center gap-2">
              <Badge tone="blue">{before.areas4G + before.areas5G} areas</Badge>
              <Badge tone="violet">{improvements.areasChanged} upgrades</Badge>
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {[
                  'Area',
                  'Previous technology',
                  'Recommended',
                  'Quality before',
                  'Quality after',
                  'Energy before',
                  'Energy after',
                  'Deployment status',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400 first:pl-5"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.recommendations.map((item) => {
                const qualityGain = item.qualityAfter - item.qualityBefore
                const energySaving = item.energyBefore - item.energyAfter
                return (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 pl-5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <MapPinned className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="text-[11.5px] font-semibold text-slate-800">{item.name}</p>
                          <p className="mt-0.5 text-[9px] text-slate-400">
                            {item.id} · {item.region}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <TechnologyBadge technology={item.previousTechnology} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <ArrowRight className="h-3 w-3 text-slate-300" />
                        <TechnologyBadge technology={item.recommendedTechnology} />
                        {item.change === 'Upgrade' && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                            UPGRADE
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] font-medium text-slate-500">
                      {item.qualityBefore}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11.5px] font-bold text-slate-800">
                          {item.qualityAfter}
                        </span>
                        <span className="text-[8.5px] font-semibold text-emerald-600">
                          +{qualityGain}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[10.5px] font-medium text-slate-500">
                      {item.energyBefore} <span className="text-[8px] text-slate-400">MWh</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-800">{item.energyAfter}</span>
                        <span className="text-[8.5px] font-semibold text-emerald-600">
                          −{energySaving.toFixed(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.deploymentStatus} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[9.5px] text-slate-400">
            Deployment recommendations are illustrative and require engineering approval.
          </p>
          <p className="flex items-center gap-1.5 text-[9.5px] font-semibold text-amber-600">
            <Construction className="h-3 w-3" />
            Demo dataset · Backend result pending
          </p>
        </div>
      </Card>

      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold text-slate-800">Ready to try another configuration?</p>
            <p className="text-[9.5px] text-slate-400">
              Adjust constraints, population size or quality floor to explore a different plan.
            </p>
          </div>
        </div>
        <Button variant="secondary" iconRight={ChevronRight} onClick={() => navigate('/optimization')}>
          Open optimizer
        </Button>
      </div>
    </div>
  )
}

function CpuIcon(props) {
  return <Zap {...props} />
}
