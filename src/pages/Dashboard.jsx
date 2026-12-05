import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  Gauge,
  Leaf,
  MapPinned,
  Play,
  RadioTower,
  RefreshCw,
  ShieldCheck,
  Signal,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { Card, CardHeader } from '../components/ui/Card'
import Badge, { StatusBadge, TechnologyBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import ChartTooltip from '../components/ui/ChartTooltip'
import ProgressBar from '../components/ui/ProgressBar'
import { DashboardSkeleton } from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import {
  environmentalTrend,
  kpiSparklines,
  recentActivity,
} from '../data/mockData'
import {
  formatCompact,
  formatNumber,
  formatPercent,
} from '../utils/formatters'
import { exportCsv } from '../utils/export'

const activityIcons = {
  optimization: BrainCircuit,
  alert: AlertTriangle,
  deployment: RadioTower,
  environment: Leaf,
  area: Building2,
}

const activityTones = {
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  slate: 'bg-slate-100 text-slate-500',
}

export default function Dashboard() {
  const navigate = useNavigate()
  const {
    areas,
    areasLoading,
    areasError,
    loadAreas,
    config,
    addToast,
  } = useApp()

  const metrics = useMemo(() => {
    const list = areas || []
    const count5G = list.filter((area) => area.technology === '5G').length
    const count4G = list.filter((area) => area.technology === '4G').length
    const totalQuality = list.reduce((sum, area) => sum + Number(area.quality || 0), 0)
    const totalEnergy = list.reduce((sum, area) => sum + Number(area.energy || 0), 0)
    const totalImpact = list.reduce((sum, area) => sum + Number(area.environmentalImpact || 0), 0)
    const totalUsers = list.reduce((sum, area) => sum + Number(area.users || 0), 0)
    const avgQuality = list.length ? totalQuality / list.length : 0
    const budget = Number(config.maxEnvironmentalImpact) || 420
    const budgetUsage = budget ? (totalImpact / budget) * 100 : 0
    const underperforming = list.filter((area) => area.status === 'Underperforming').length
    return {
      count4G,
      count5G,
      avgQuality,
      totalEnergy,
      totalImpact,
      totalUsers,
      budgetUsage,
      budget,
      underperforming,
      count5GPercent: list.length ? (count5G / list.length) * 100 : 0,
    }
  }, [areas, config.maxEnvironmentalImpact])

  const qualityData = useMemo(
    () =>
      (areas || []).map((area) => ({
        ...area,
        shortName: area.name.split(' ')[0],
      })),
    [areas],
  )

  const energyData = useMemo(
    () =>
      (areas || []).map((area) => ({
        name: area.name.split(' ')[0],
        fullName: area.name,
        energy: area.energy,
        technology: area.technology,
      })),
    [areas],
  )

  const donutData = [
    { name: '5G areas', value: metrics.count5G, key: '5G' },
    { name: '4G areas', value: metrics.count4G, key: '4G' },
  ]

  const handleExport = () => {
    exportCsv(
      'netoptim-deployment-overview.csv',
      areas || [],
      [
        { label: 'Area ID', key: 'id' },
        { label: 'Area name', key: 'name' },
        { label: 'City', key: 'city' },
        { label: 'Technology', key: 'technology' },
        { label: 'Users', key: 'users' },
        { label: 'Traffic demand (%)', key: 'trafficDemand' },
        { label: 'Quality', key: 'quality' },
        { label: 'Energy (MWh)', key: 'energy' },
        { label: 'Environmental impact', key: 'environmentalImpact' },
        { label: 'Status', key: 'status' },
      ],
    )
    addToast({
      type: 'success',
      title: 'Export ready',
      message: 'Deployment overview downloaded as CSV.',
    })
  }

  if (areasLoading && !areas) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Network Overview"
          subtitle="Monitor your 4G/5G infrastructure and optimization performance."
          actions={
            <Badge tone="amber" dot>
              Loading network data
            </Badge>
          }
        />
        <DashboardSkeleton />
      </div>
    )
  }

  if (areasError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Network Overview"
          subtitle="Monitor your 4G/5G infrastructure and optimization performance."
        />
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            Network data could not be loaded
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">{areasError}</p>
          <Button className="mt-5" icon={RefreshCw} onClick={loadAreas}>
            Retry
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Network Overview"
        subtitle="Monitor your 4G/5G infrastructure and optimization performance."
        badge={
          <Badge tone="emerald" dot className="mt-1">
            Network operational
          </Badge>
        }
        actions={
          <>
            <span className="mr-1 hidden items-center gap-1.5 text-[10px] font-medium text-slate-400 xl:flex">
              <RefreshCw className="h-3 w-3" />
              Synced 2 min ago
            </span>
            <Button variant="secondary" size="md" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button
              size="md"
              icon={Play}
              onClick={() => navigate('/optimization')}
            >
              Run optimization
            </Button>
          </>
        }
      />

      {/* Optimization opportunity banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-[#0b1d36] to-[#182e52] px-5 py-5 shadow-[0_18px_40px_-24px_rgba(8,21,42,0.8)] sm:px-6 lg:px-7">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-40" />
        <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] text-blue-300">
              <Sparkles className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-blue-300/90">
                Optimization opportunity
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">
                Your network has {(94.6 - metrics.avgQuality).toFixed(1)} quality points of headroom.
              </h2>
              <p className="mt-1 max-w-2xl text-[11.5px] leading-relaxed text-slate-400">
                {metrics.underperforming} areas are below the quality floor. Configure the MOA
                objective to generate an optimized 4G/5G deployment plan.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <div className="hidden items-center gap-5 border-r border-white/10 pr-5 sm:flex">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-500">Quality</p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {metrics.avgQuality.toFixed(1)}
                  <span className="text-[10px] font-medium text-slate-500"> / 100</span>
                </p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider text-slate-500">Budget</p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {metrics.budgetUsage.toFixed(0)}%
                  <span className="text-[10px] font-medium text-slate-500"> used</span>
                </p>
              </div>
            </div>
            <Button
              variant="white"
              size="md"
              iconRight={ArrowRight}
              onClick={() => navigate('/optimization')}
              className="bg-white text-navy-900 hover:bg-blue-50"
            >
              Open optimizer
            </Button>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={MapPinned}
          label="Total network areas"
          value={areas?.length || 0}
          unit="areas"
          trend="+2"
          positive
          trendDirection="up"
          sparkData={kpiSparklines.areas}
          tone="blue"
          link="/areas"
          delayClass="animate-fade-up"
        />
        <StatCard
          icon={Signal}
          label="4G deployed areas"
          value={metrics.count4G}
          unit="areas"
          trend="−1"
          positive={false}
          trendDirection="down"
          sparkData={kpiSparklines.fourG}
          tone="cyan"
          link="/areas"
          delayClass="animate-fade-up animation-delay-75"
        />
        <StatCard
          icon={RadioTower}
          label="5G deployed areas"
          value={metrics.count5G}
          unit="areas"
          trend="+3"
          positive
          trendDirection="up"
          sparkData={kpiSparklines.fiveG}
          tone="violet"
          link="/areas"
          delayClass="animate-fade-up animation-delay-150"
        />
        <StatCard
          icon={Gauge}
          label="Average network quality"
          value={metrics.avgQuality.toFixed(1)}
          unit="/ 100"
          trend="+4.8%"
          positive
          trendDirection="up"
          sparkData={kpiSparklines.quality}
          tone="emerald"
          delayClass="animate-fade-up"
        />
        <StatCard
          icon={Zap}
          label="Total energy consumption"
          value={formatNumber(metrics.totalEnergy)}
          unit="MWh"
          trend="−6.2%"
          positive
          trendDirection="down"
          sparkData={kpiSparklines.energy}
          tone="amber"
          delayClass="animate-fade-up animation-delay-75"
        />
        <StatCard
          icon={Leaf}
          label="Environmental budget"
          value={formatPercent(metrics.budgetUsage, 0)}
          trend="−3.1 pts"
          positive
          trendDirection="down"
          sparkData={kpiSparklines.budget}
          tone="emerald"
          link="/analytics"
          delayClass="animate-fade-up animation-delay-150"
        />
      </div>

      {/* Charts — row 1 */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="animate-fade-up overflow-hidden xl:col-span-4">
          <CardHeader
            title="4G vs 5G distribution"
            subtitle="Current technology mix across all areas"
            action={
              <button
                type="button"
                onClick={() => navigate('/areas')}
                className="flex items-center gap-1 text-[10.5px] font-semibold text-brand-600 hover:text-brand-700"
              >
                View areas <ArrowUpRight className="h-3 w-3" />
              </button>
            }
          />
          <div className="p-5">
            <div className="relative h-[205px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={63}
                    outerRadius={88}
                    paddingAngle={4}
                    cornerRadius={7}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    <Cell fill="#7c3aed" />
                    <Cell fill="#2563eb" />
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltip hideLabel formatter={(value) => `${value} areas`} />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-[32px] font-bold leading-none tracking-tight text-slate-950">
                  {areas?.length || 0}
                </span>
                <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Total areas
                </span>
              </div>
            </div>
            <div className="mt-1 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-violet-500" />
                  <span className="text-[10px] font-semibold text-violet-700">5G deployed</span>
                </div>
                <div className="mt-1.5 flex items-end justify-between">
                  <span className="font-display text-xl font-bold text-slate-950">
                    {metrics.count5G}
                  </span>
                  <span className="text-[10px] font-semibold text-violet-600">
                    {formatPercent(metrics.count5GPercent, 0)}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-blue-500" />
                  <span className="text-[10px] font-semibold text-blue-700">4G deployed</span>
                </div>
                <div className="mt-1.5 flex items-end justify-between">
                  <span className="font-display text-xl font-bold text-slate-950">
                    {metrics.count4G}
                  </span>
                  <span className="text-[10px] font-semibold text-blue-600">
                    {formatPercent(100 - metrics.count5GPercent, 0)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <p className="text-[10px] leading-snug text-slate-500">
                <span className="font-semibold text-slate-700">5G coverage is expanding.</span>{' '}
                Three areas are candidates for upgrade.
              </p>
            </div>
          </div>
        </Card>

        <Card className="animate-fade-up xl:col-span-8">
          <CardHeader
            title="Network quality by area"
            subtitle="Measured quality index against the configured threshold"
            action={
              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 text-[10px] font-medium text-slate-500 sm:flex">
                  <span className="h-2 w-2 rounded-sm bg-violet-500" /> 5G
                </span>
                <span className="hidden items-center gap-1.5 text-[10px] font-medium text-slate-500 sm:flex">
                  <span className="h-2 w-2 rounded-sm bg-blue-500" /> 4G
                </span>
                <Badge tone="amber">Floor {config.minNetworkQuality}</Badge>
              </div>
            }
          />
          <div className="px-3 pb-3 pt-4 sm:px-4">
            <div className="h-[330px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={qualityData}
                  layout="vertical"
                  margin={{ top: 3, right: 26, left: 4, bottom: 2 }}
                  barCategoryGap={8}
                >
                  <CartesianGrid horizontal={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={76}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#64748b' }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                    content={
                      <ChartTooltip
                        formatter={(value) => `${value} / 100`}
                        labelPrefix=""
                      />
                    }
                  />
                  <ReferenceLine
                    x={Number(config.minNetworkQuality)}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth={1.3}
                  />
                  <Bar dataKey="quality" name="Quality" radius={[0, 5, 5, 0]} barSize={11}>
                    {qualityData.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.technology === '5G' ? '#7c3aed' : '#2563eb'}
                        opacity={0.92}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col items-start justify-between gap-2 px-2 pt-1 sm:flex-row sm:items-center">
              <p className="text-[10px] text-slate-400">
                Quality weighted across active users · Updated 4 minutes ago
              </p>
              <button
                type="button"
                onClick={() => navigate('/areas')}
                className="flex items-center gap-1 text-[10.5px] font-semibold text-brand-600 hover:text-brand-700"
              >
                Inspect all areas <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts — row 2 */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="animate-fade-up xl:col-span-7">
          <CardHeader
            title="Energy consumption by area"
            subtitle="Monthly site energy draw across the active footprint"
            action={
              <div className="flex items-center gap-2">
                <Badge tone="amber" icon={Zap}>
                  {formatNumber(metrics.totalEnergy)} MWh
                </Badge>
              </div>
            }
          />
          <div className="px-3 pb-4 pt-5 sm:px-4">
            <div className="h-[248px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energyData} margin={{ top: 5, right: 6, left: -18, bottom: 8 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-28}
                    textAnchor="end"
                    height={44}
                    tick={{ fontSize: 9, fill: '#94a3b8' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148,163,184,0.07)' }}
                    content={<ChartTooltip suffix=" MWh" />}
                  />
                  <Bar dataKey="energy" name="Energy" radius={[5, 5, 0, 0]} barSize={19}>
                    {energyData.map((entry) => (
                      <Cell
                        key={entry.fullName}
                        fill={entry.technology === '5G' ? '#8b5cf6' : '#3b82f6'}
                        opacity={0.88}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-violet-500" /> 5G sites
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-blue-500" /> 4G sites
                </span>
              </div>
              <p className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                <Activity className="h-3 w-3" /> 6.2% more efficient than last month
              </p>
            </div>
          </div>
        </Card>

        <Card className="animate-fade-up xl:col-span-5">
          <CardHeader
            title="Environmental impact"
            subtitle="Carbon impact against the permitted budget"
            action={<Badge tone="emerald" dot>Within budget</Badge>}
          />
          <div className="px-3 pb-5 pt-5 sm:px-4">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={environmentalTrend}
                  margin={{ top: 4, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="impactGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                  />
                  <YAxis
                    domain={[0, 500]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                    width={44}
                    tickFormatter={(value) => `${value}`}
                  />
                  <Tooltip content={<ChartTooltip suffix=" tCO₂e" />} />
                  <Area
                    type="monotone"
                    dataKey="impact"
                    name="Impact"
                    stroke="#10b981"
                    strokeWidth={2.2}
                    fill="url(#impactGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="budget"
                    name="Budget"
                    stroke="#f59e0b"
                    strokeWidth={1.4}
                    strokeDasharray="5 4"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Budget usage
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-slate-800">
                    {formatNumber(metrics.totalImpact)} / {formatNumber(metrics.budget)} tCO₂e
                  </p>
                </div>
                <span className="text-lg font-bold text-emerald-600">
                  {formatPercent(metrics.budgetUsage, 0)}
                </span>
              </div>
              <ProgressBar
                value={metrics.budgetUsage}
                tone={metrics.budgetUsage > 90 ? 'rose' : metrics.budgetUsage > 75 ? 'amber' : 'emerald'}
                className="mt-2.5"
              />
              <p className="mt-2 text-[9.5px] text-slate-400">
                {formatNumber(Math.max(0, metrics.budget - metrics.totalImpact))} tCO₂e of budget
                remains available.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Table + activity */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="animate-fade-up overflow-hidden xl:col-span-8">
          <CardHeader
            title="Deployment overview"
            subtitle="Live state of the network footprint"
            action={
              <Button
                variant="ghost"
                size="sm"
                iconRight={ArrowRight}
                onClick={() => navigate('/areas')}
              >
                View all
              </Button>
            }
          />
          {areas?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60">
                    {['Area', 'Tech', 'Users', 'Traffic', 'Quality', 'Energy', 'Status'].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-5 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-slate-400 first:pl-6"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {areas.slice(0, 6).map((area) => (
                    <tr
                      key={area.id}
                      onClick={() => navigate('/areas')}
                      className="group cursor-pointer transition hover:bg-slate-50/70"
                    >
                      <td className="w-[225px] px-5 py-3 first:pl-6">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-white group-hover:text-brand-600 group-hover:shadow-sm">
                            <MapPinned className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[11.5px] font-semibold text-slate-800">
                              {area.name}
                            </p>
                            <p className="truncate text-[9.5px] text-slate-400">
                              {area.id} · {area.city}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <TechnologyBadge technology={area.technology} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                          <Users className="h-3 w-3 text-slate-400" />
                          {formatCompact(area.users)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-[11px] font-medium text-slate-600">
                        {area.trafficDemand}%
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex w-[85px] items-center gap-2">
                          <ProgressBar
                            value={area.quality}
                            tone={area.quality < 70 ? 'rose' : area.quality < 80 ? 'amber' : 'emerald'}
                            size="xs"
                            className="flex-1"
                          />
                          <span className="w-6 text-right text-[10.5px] font-semibold text-slate-700">
                            {area.quality}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-[11px] font-medium text-slate-600">
                        {area.energy} <span className="text-[9px] text-slate-400">MWh</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <StatusBadge status={area.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={MapPinned}
              title="No areas configured"
              description="Add your first geographical area to start monitoring the network."
              action={
                <Button size="sm" onClick={() => navigate('/areas')}>
                  Manage areas
                </Button>
              }
            />
          )}
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3">
            <p className="text-[10px] text-slate-400">
              Showing {Math.min(6, areas?.length || 0)} of {areas?.length || 0} network areas
            </p>
            <span className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-600">
              <CheckCircle2 className="h-3 w-3" />
              Data integrity verified
            </span>
          </div>
        </Card>

        <Card className="animate-fade-up xl:col-span-4">
          <CardHeader
            title="Recent activity"
            subtitle="Latest network and optimization events"
            action={
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="text-[10px] font-semibold text-brand-600 hover:text-brand-700"
              >
                View all
              </button>
            }
          />
          <div className="p-5">
            <div className="space-y-0">
              {recentActivity.map((item, index) => {
                const Icon = activityIcons[item.type] || Activity
                return (
                  <div key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < recentActivity.length - 1 && (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-28px)] w-px bg-slate-100" />
                    )}
                    <span
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        activityTones[item.tone] || activityTones.slate
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[11.5px] font-semibold leading-snug text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                        {item.detail}
                      </p>
                      <p className="mt-1 text-[9px] font-medium text-slate-400">{item.time}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/70 px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-[10.5px] font-semibold text-amber-900">2 quality alerts</p>
                  <p className="text-[9.5px] text-amber-700/80">Review underperforming areas</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/areas')}
                className="rounded-lg bg-white p-1.5 text-amber-700 shadow-sm transition hover:bg-amber-100"
                aria-label="Review quality alerts"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
