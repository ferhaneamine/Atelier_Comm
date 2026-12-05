import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Gauge,
  Leaf,
  MapPin,
  RadioTower,
  Signal,
  Sparkles,
  TrendingUp,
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
import {
  analyticsQualityTrend,
  energyByRegion,
  environmentalTrend,
  kpiSparklines,
  optimizationHistory,
  optimizationPerformance,
} from '../data/mockData'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import StatCard from '../components/ui/StatCard'
import { Card, CardHeader } from '../components/ui/Card'
import ChartTooltip from '../components/ui/ChartTooltip'
import ProgressBar from '../components/ui/ProgressBar'
import { classNames, formatNumber, formatPercent } from '../utils/formatters'
import { exportCsv, printPage } from '../utils/export'

const ranges = [
  { id: '7d', label: '7D', points: 4, description: 'Last 7 days' },
  { id: '30d', label: '30D', points: 8, description: 'Last 30 days' },
  { id: '90d', label: '90D', points: 12, description: 'Last 90 days' },
]

const regionOffsets = {
  'All regions': 0,
  Central: 6.5,
  Western: 3.2,
  Eastern: 2.1,
  Northern: -2.4,
  Southern: -8.7,
}

export default function Analytics() {
  const navigate = useNavigate()
  const { areas, config, addToast } = useApp()
  const [range, setRange] = useState('30d')
  const [region, setRegion] = useState('All regions')
  const [reportType, setReportType] = useState('Network performance')
  const rangeMeta = ranges.find((item) => item.id === range)

  const scopedAreas = useMemo(
    () =>
      region === 'All regions'
        ? areas || []
        : (areas || []).filter((area) => area.region === region),
    [areas, region],
  )

  const metrics = useMemo(() => {
    const list = scopedAreas
    const fiveG = list.filter((area) => area.technology === '5G').length
    const quality = list.length
      ? list.reduce((sum, area) => sum + area.quality, 0) / list.length
      : 0
    const energy = list.reduce((sum, area) => sum + area.energy, 0)
    const impact = list.reduce((sum, area) => sum + area.environmentalImpact, 0)
    return {
      quality,
      fiveG,
      fiveGPercent: list.length ? (fiveG / list.length) * 100 : 0,
      energy,
      impact,
      total: list.length,
      budgetUsage: config.maxEnvironmentalImpact
        ? (impact / config.maxEnvironmentalImpact) * 100
        : 0,
    }
  }, [scopedAreas, config.maxEnvironmentalImpact])

  const qualityData = useMemo(() => {
    const offset = regionOffsets[region] || 0
    return analyticsQualityTrend.slice(-rangeMeta.points).map((item) => ({
      ...item,
      fourG: Math.min(100, Math.max(0, Math.round((item.fourG + offset * 0.7) * 10) / 10)),
      fiveG: Math.min(100, Math.max(0, Math.round((item.fiveG + offset * 0.45) * 10) / 10)),
    }))
  }, [rangeMeta.points, region])

  const environmentData = useMemo(() => {
    const totalImpact = (areas || []).reduce(
      (sum, area) => sum + Number(area.environmentalImpact || 0),
      0,
    )
    const scale = totalImpact ? metrics.impact / totalImpact : 1
    return environmentalTrend.map((item, index) => ({
      ...item,
      impact:
        index === environmentalTrend.length - 1
          ? Math.round(metrics.impact * 10) / 10
          : Math.round(item.impact * scale * 10) / 10,
    }))
  }, [areas, metrics.impact])

  const mixData = useMemo(() => {
    const fiveG = scopedAreas.filter((area) => area.technology === '5G').length
    const fourG = scopedAreas.length - fiveG
    return [
      { name: '4G areas', value: fourG, color: '#2563eb' },
      { name: '5G areas', value: fiveG, color: '#7c3aed' },
    ]
  }, [scopedAreas])

  const reports = [
    {
      name: 'Network performance report',
      description: 'Quality, availability and coverage by region',
      type: 'Performance',
      date: 'Dec 04, 2026',
      icon: Gauge,
      tone: 'blue',
    },
    {
      name: 'Environmental compliance',
      description: 'Carbon impact against the permitted budget',
      type: 'Environment',
      date: 'Dec 03, 2026',
      icon: Leaf,
      tone: 'emerald',
    },
    {
      name: 'Optimization executive summary',
      description: 'MOA run outcomes and deployment recommendations',
      type: 'Optimization',
      date: 'Dec 03, 2026',
      icon: Sparkles,
      tone: 'violet',
    },
    {
      name: 'Energy efficiency analysis',
      description: 'Consumption comparison across 4G and 5G sites',
      type: 'Energy',
      date: 'Nov 30, 2026',
      icon: Zap,
      tone: 'amber',
    },
  ]

  const handleExport = () => {
    exportCsv(
      `netoptim-analytics-${range}-${region.toLowerCase().replace(/\s+/g, '-')}.csv`,
      qualityData,
      [
        { label: 'Period', key: 'label' },
        { label: '4G quality', key: 'fourG' },
        { label: '5G quality', key: 'fiveG' },
        { label: 'Target', key: 'target' },
        { label: 'Capacity utilization', key: 'capacity' },
      ],
    )
    addToast({
      type: 'success',
      title: 'Analytics report exported',
      message: `${rangeMeta.description} · ${region}. CSV download is ready.`,
    })
  }

  const handleReport = (report) => {
    exportCsv(
      `netoptim-${report.type.toLowerCase().replace(/\s+/g, '-')}-report.csv`,
      [
        {
          metric: 'Scope',
          value: region,
          period: rangeMeta.description,
          generated: new Date().toLocaleString(),
        },
        {
          metric: 'Average quality',
          value: metrics.quality.toFixed(1),
          period: rangeMeta.description,
          generated: new Date().toLocaleString(),
        },
        {
          metric: '5G adoption',
          value: formatPercent(metrics.fiveGPercent, 0),
          period: rangeMeta.description,
          generated: new Date().toLocaleString(),
        },
        {
          metric: 'Energy consumption',
          value: `${formatNumber(metrics.energy)} MWh`,
          period: rangeMeta.description,
          generated: new Date().toLocaleString(),
        },
        {
          metric: 'Environmental impact',
          value: `${formatNumber(metrics.impact)} tCO₂e`,
          period: rangeMeta.description,
          generated: new Date().toLocaleString(),
        },
      ],
      [
        { label: 'Metric', key: 'metric' },
        { label: 'Value', key: 'value' },
        { label: 'Period', key: 'period' },
        { label: 'Generated', key: 'generated' },
      ],
    )
    addToast({
      type: 'success',
      title: 'Report exported',
      message: `${report.name} has been downloaded as a CSV preview.`,
    })
  }

  const handlePrint = () => {
    addToast({
      type: 'info',
      title: 'Preparing report view',
      message: 'Use “Save as PDF” in the print dialog to export a PDF.',
    })
    window.setTimeout(() => printPage(), 250)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics & Reports"
        subtitle="Track network quality, environmental performance and optimization outcomes across your footprint."
        badge={<Badge tone="amber" dot>Demo analytics</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={FileDown} onClick={handlePrint} className="no-print">
              Export PDF
            </Button>
            <Button icon={Download} onClick={handleExport} className="no-print">
              Export report
            </Button>
          </>
        }
      />

      {/* Filter toolbar */}
      <Card className="flex flex-col gap-3 p-3.5 sm:p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
            Date range
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1">
            {ranges.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={classNames(
                  'rounded-lg px-3 py-1.5 text-[10.5px] font-bold transition',
                  range === item.id
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="hidden text-[9.5px] text-slate-400 sm:inline">
            {rangeMeta.description}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white pl-2.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              className="h-9 bg-transparent pr-8 text-[10.5px] font-semibold text-slate-600 outline-none"
              aria-label="Filter analytics by region"
            >
              {['All regions', 'Central', 'Western', 'Eastern', 'Northern', 'Southern'].map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white pl-2.5">
            <BarChart3 className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={reportType}
              onChange={(event) => setReportType(event.target.value)}
              className="h-9 bg-transparent pr-8 text-[10.5px] font-semibold text-slate-600 outline-none"
              aria-label="Report type"
            >
              {['Network performance', 'Environmental', 'Optimization', 'Energy'].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <span className="hidden items-center gap-1.5 text-[9px] font-medium text-slate-400 lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Mock data · refreshed locally
          </span>
        </div>
      </Card>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Gauge}
          label="Average quality"
          value={metrics.quality.toFixed(1)}
          unit="/ 100"
          trend="+4.8%"
          positive
          trendDirection="up"
          sparkData={kpiSparklines.quality}
          tone="emerald"
          compare={`${rangeMeta.description} · ${region}`}
        />
        <StatCard
          icon={RadioTower}
          label="5G adoption"
          value={formatPercent(metrics.fiveGPercent, 0)}
          trend="+8.2 pts"
          positive
          trendDirection="up"
          sparkData={kpiSparklines.fiveG}
          tone="violet"
          compare={`${metrics.fiveG} of ${metrics.total} areas`}
        />
        <StatCard
          icon={Zap}
          label="Energy consumption"
          value={formatNumber(metrics.energy)}
          unit="MWh"
          trend="−6.2%"
          positive
          trendDirection="down"
          sparkData={kpiSparklines.energy}
          tone="amber"
          compare={`${rangeMeta.description} · ${region}`}
        />
        <StatCard
          icon={Sparkles}
          label="Optimization runs"
          value="24"
          unit="total"
          trend="+6"
          positive
          trendDirection="up"
          sparkData={[7, 9, 10, 12, 14, 15, 17, 18, 20, 21, 23, 24]}
          tone="blue"
          compare="this quarter"
        />
      </div>

      {/* Quality trend + deployment mix */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            title="Network quality trends"
            subtitle={`4G and 5G quality index · ${rangeMeta.description.toLowerCase()} · ${region}`}
            action={
              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 text-[9.5px] font-medium text-slate-500 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-violet-500" /> 5G
                </span>
                <span className="hidden items-center gap-1.5 text-[9.5px] font-medium text-slate-500 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-blue-500" /> 4G
                </span>
                <Badge tone="emerald" icon={TrendingUp}>
                  +4.8%
                </Badge>
              </div>
            }
          />
          <div className="px-3 pb-4 pt-4 sm:px-4">
            <div className="h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={qualityData} margin={{ top: 8, right: 12, left: 0, bottom: 2 }}>
                  <defs>
                    <linearGradient id="quality5gArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                  />
                  <YAxis
                    domain={[50, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip content={<ChartTooltip suffix=" / 100" />} />
                  <ReferenceLine
                    y={config.minNetworkQuality}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth={1.1}
                  />
                  <Area
                    type="monotone"
                    dataKey="fiveG"
                    name="5G quality"
                    stroke="#7c3aed"
                    strokeWidth={2.2}
                    fill="url(#quality5gArea)"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="fourG"
                    name="4G quality"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <p className="flex items-center gap-1.5 text-[9.5px] text-slate-400">
                <span className="h-px w-4 border-t border-dashed border-amber-500" />
                Quality floor {config.minNetworkQuality}
              </p>
              <p className="text-[9.5px] text-slate-400">
                ​5G consistently outperforms 4G by 11–14 quality points.
              </p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader
            title="4G / 5G deployment statistics"
            subtitle={`Current mix · ${region}`}
            action={<Badge tone="violet">{metrics.total} areas</Badge>}
          />
          <div className="p-5">
            <div className="grid grid-cols-[1fr_150px] items-center gap-3">
              <div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/50 p-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                        <RadioTower className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-violet-600">
                          5G deployed
                        </p>
                        <p className="text-lg font-bold leading-none text-slate-900">
                          {metrics.fiveG}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-violet-700">
                      {formatPercent(metrics.fiveGPercent, 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/50 p-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <Signal className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-blue-600">
                          4G deployed
                        </p>
                        <p className="text-lg font-bold leading-none text-slate-900">
                          {metrics.total - metrics.fiveG}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-blue-700">
                      {formatPercent(100 - metrics.fiveGPercent, 0)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="relative h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mixData}
                      dataKey="value"
                      innerRadius={47}
                      outerRadius={67}
                      paddingAngle={4}
                      cornerRadius={5}
                      stroke="none"
                    >
                      {mixData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip hideLabel formatter={(value) => `${value} areas`} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-slate-900">{metrics.total}</span>
                  <span className="text-[7.5px] font-semibold uppercase tracking-wider text-slate-400">
                    areas
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold text-slate-600">5G transformation target</p>
                <span className="text-[10px] font-bold text-slate-800">
                  {formatPercent(metrics.fiveGPercent, 0)} / 75%
                </span>
              </div>
              <ProgressBar value={Math.min(100, (metrics.fiveGPercent / 75) * 100)} tone="violet" className="mt-2" />
              <p className="mt-2 text-[9px] text-slate-400">
                {Math.max(0, Math.round(metrics.total * 0.75) - metrics.fiveG)} additional 5G areas
                required to reach the transformation target.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
              <span className="flex items-center gap-1.5 text-[9px] text-slate-400">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                Network availability
              </span>
              <span className="text-[10px] font-bold text-slate-700">99.92%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Environment + energy */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Environmental impact analysis"
            subtitle="Monthly carbon impact against the permitted budget"
            action={
              <Badge tone={metrics.budgetUsage <= 100 ? 'emerald' : 'rose'} dot>
                {formatPercent(metrics.budgetUsage, 0)} of budget
              </Badge>
            }
          />
          <div className="px-3 pb-4 pt-5 sm:px-4">
            <div className="h-[245px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={environmentData} margin={{ top: 5, right: 12, left: 0, bottom: 2 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                  />
                  <YAxis
                    domain={[0, 500]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip content={<ChartTooltip suffix=" tCO₂e" />} />
                  <ReferenceLine
                    y={config.maxEnvironmentalImpact}
                    stroke="#f59e0b"
                    strokeDasharray="5 4"
                    strokeWidth={1.2}
                  />
                  <Bar dataKey="impact" name="Impact" radius={[5, 5, 0, 0]} barSize={26}>
                    {environmentData.map((entry, index) => (
                      <Cell
                        key={entry.month}
                        fill={index === environmentData.length - 1 ? '#059669' : '#34d399'}
                        opacity={0.85}
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
              <div>
                <p className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Current
                </p>
                <p className="mt-0.5 text-[11px] font-bold text-slate-800">
                  {formatNumber(metrics.impact)} <span className="text-[8px] font-medium text-slate-400">tCO₂e</span>
                </p>
              </div>
              <div>
                <p className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Budget
                </p>
                <p className="mt-0.5 text-[11px] font-bold text-slate-800">
                  {formatNumber(config.maxEnvironmentalImpact)}
                </p>
              </div>
              <div>
                <p className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Remaining
                </p>
                <p className="mt-0.5 text-[11px] font-bold text-emerald-600">
                  {formatNumber(Math.max(0, config.maxEnvironmentalImpact - metrics.impact))}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Energy consumption comparison"
            subtitle="Monthly energy draw by region and technology"
            action={<Badge tone="amber" icon={Zap}>MWh</Badge>}
          />
          <div className="px-3 pb-4 pt-5 sm:px-4">
            <div className="h-[245px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energyByRegion} margin={{ top: 5, right: 6, left: 0, bottom: 2 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="region"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9.5, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip cursor={{ fill: 'rgba(148,163,184,0.06)' }} content={<ChartTooltip suffix=" MWh" />} />
                  <Bar dataKey="fourG" name="4G sites" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={13} />
                  <Bar dataKey="fiveG" name="5G sites" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={13} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[9.5px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-blue-500" /> 4G
                </span>
                <span className="flex items-center gap-1.5 text-[9.5px] font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-violet-500" /> 5G
                </span>
              </div>
              <span className="text-[9.5px] text-slate-400">
                {formatNumber(energyByRegion.reduce((sum, item) => sum + item.fourG + item.fiveG, 0))}{' '}
                MWh network total
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Optimization performance + history */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader
            title="Optimization performance"
            subtitle="Quality before and after each MOA run"
            action={<Badge tone="emerald" icon={TrendingUp}>+13.1 best gain</Badge>}
          />
          <div className="px-3 pb-4 pt-5 sm:px-4">
            <div className="h-[265px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={optimizationPerformance} margin={{ top: 5, right: 4, left: 0, bottom: 2 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="run"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fill: '#94a3b8' }}
                  />
                  <YAxis
                    domain={[70, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fill: '#94a3b8' }}
                    width={42}
                  />
                  <Tooltip cursor={{ fill: 'rgba(148,163,184,0.06)' }} content={<ChartTooltip suffix=" / 100" />} />
                  <Bar dataKey="before" name="Before" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={13} />
                  <Bar dataKey="after" name="After" fill="#7c3aed" radius={[4, 4, 0, 0]} barSize={13} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-slate-200" /> Baseline
                </span>
                <span className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                  <span className="h-2 w-2 rounded-sm bg-violet-500" /> Optimized
                </span>
              </div>
              <p className="text-[9.5px] font-semibold text-slate-500">5 recent runs</p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            title="Historical optimization runs"
            subtitle="Latest MOA execution history and measured impact"
            action={
              <Button variant="ghost" size="sm" iconRight={ArrowUpRight} onClick={() => navigate('/results')}>
                Results
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {['Run', 'Date', 'Areas', 'Fitness', 'Quality gain', 'Energy saved', 'Status'].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-4 py-2.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-slate-400 first:pl-5"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {optimizationHistory.map((run) => (
                  <tr key={run.id} className="transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 pl-5">
                      <button
                        type="button"
                        onClick={() => navigate('/results')}
                        className="font-mono text-[10px] font-semibold text-brand-600 hover:text-brand-700"
                      >
                        {run.id}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[10px] text-slate-500">
                      {run.date}
                      <span className="ml-1 text-[8.5px] text-slate-400">{run.time}</span>
                    </td>
                    <td className="px-4 py-3 text-[10.5px] font-medium text-slate-600">{run.areas}</td>
                    <td className="px-4 py-3">
                      <span className="text-[10.5px] font-bold text-slate-800">{run.fitness}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                        +{run.qualityGain}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">
                        −{run.energySaving}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" />
                        {run.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <p className="text-[9.5px] text-slate-400">Showing 5 of 24 runs</p>
            <button
              type="button"
              onClick={() => navigate('/results')}
              className="flex items-center gap-1 text-[9.5px] font-semibold text-brand-600 hover:text-brand-700"
            >
              View all history <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </Card>
      </div>

      {/* Reports library */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Reports & exports"
          subtitle="Downloadable analytics reports for the selected scope"
          action={<Badge tone="blue">{reportType}</Badge>}
        />
        <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {reports.map((report) => {
            const Icon = report.icon
            const tones = {
              blue: 'bg-blue-50 text-blue-600',
              emerald: 'bg-emerald-50 text-emerald-600',
              violet: 'bg-violet-50 text-violet-600',
              amber: 'bg-amber-50 text-amber-600',
            }
            return (
              <div
                key={report.name}
                className="group border-b border-slate-100 p-5 transition hover:bg-slate-50/60 sm:border-r lg:last:border-r-0"
              >
                <div className="flex items-start justify-between">
                  <span className={classNames('flex h-9 w-9 items-center justify-center rounded-xl', tones[report.tone])}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold text-slate-500">
                    <FileSpreadsheet className="h-2.5 w-2.5" /> CSV
                  </span>
                </div>
                <p className="mt-3 text-[11.5px] font-bold text-slate-800">{report.name}</p>
                <p className="mt-1 min-h-[28px] text-[9.5px] leading-relaxed text-slate-400">
                  {report.description}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[8.5px] text-slate-400">{report.date}</span>
                  <button
                    type="button"
                    onClick={() => handleReport(report)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[8.5px] font-semibold text-slate-600 shadow-sm transition group-hover:border-brand-200 group-hover:text-brand-700"
                  >
                    <Download className="h-2.5 w-2.5" />
                    Export
                  </button>
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex flex-col gap-2 bg-slate-50/60 px-5 py-3 text-[9px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5">
            <FileText className="h-3 w-3" />
            Reports are generated from the active {region.toLowerCase()} scope and {rangeMeta.description.toLowerCase()}.
          </p>
          <p className="font-medium text-amber-600">Demo exports · Backend report service not connected</p>
        </div>
      </Card>
    </div>
  )
}
