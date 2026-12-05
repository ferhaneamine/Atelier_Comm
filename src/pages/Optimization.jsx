import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  Gauge,
  Info,
  Layers,
  Leaf,
  Network,
  Play,
  RadioTower,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Signal,
  Sparkles,
  Zap,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { defaultOptimizationConfig } from '../data/mockData'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Field, Input, Select, Toggle } from '../components/ui/Form'
import ProgressBar from '../components/ui/ProgressBar'
import { validateOptimizationConfig } from '../utils/validators'
import { classNames, formatNumber } from '../utils/formatters'

const sectionStyles = {
  blue: {
    number: 'bg-blue-50 text-blue-700 ring-blue-100',
    icon: 'bg-blue-50 text-blue-600',
  },
  emerald: {
    number: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    icon: 'bg-emerald-50 text-emerald-600',
  },
  amber: {
    number: 'bg-amber-50 text-amber-700 ring-amber-100',
    icon: 'bg-amber-50 text-amber-600',
  },
  violet: {
    number: 'bg-violet-50 text-violet-700 ring-violet-100',
    icon: 'bg-violet-50 text-violet-600',
  },
}

function Section({ letter, title, subtitle, icon: Icon, tone, children }) {
  const styles = sectionStyles[tone]
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <span
          className={classNames(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ring-1 ring-inset',
            styles.number,
          )}
        >
          {letter}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[15px] font-bold text-slate-900">{title}</h2>
            <Icon className="h-3.5 w-3.5 text-slate-300" />
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{subtitle}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </Card>
  )
}

function InlineSuffix({ children }) {
  return (
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
      {children}
    </span>
  )
}

export default function Optimization() {
  const navigate = useNavigate()
  const {
    areas,
    config,
    saveConfig,
    resetConfig,
    startOptimization,
    addToast,
  } = useApp()
  const [form, setForm] = useState(config)
  const [errors, setErrors] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    setForm(config)
  }, [config])

  const currentMetrics = useMemo(() => {
    const list = areas || []
    const impact = list.reduce((sum, area) => sum + Number(area.environmentalImpact || 0), 0)
    const energy = list.reduce((sum, area) => sum + Number(area.energy || 0), 0)
    return {
      impact,
      energy,
      quality: list.length
        ? Math.round((list.reduce((sum, area) => sum + Number(area.quality || 0), 0) / list.length) * 10) / 10
        : 0,
      areaCount: list.length,
    }
  }, [areas])

  const areaCount = Math.max(0, Number(form.areaCount) || 0)
  const initial4G = Math.max(0, Math.min(Number(form.initial4G) || 0, areaCount))
  const initial5G = Math.max(0, areaCount - initial4G)
  const envUsage = form.maxEnvironmentalImpact
    ? (currentMetrics.impact / Number(form.maxEnvironmentalImpact)) * 100
    : 0
  const energyUsage = form.maxEnergyConsumption
    ? (currentMetrics.energy / Number(form.maxEnergyConsumption)) * 100
    : 0
  const estimatedEvaluations =
    (Number(form.populationSize) || 0) * (Number(form.maxIterations) || 0)
  const errorCount = Object.keys(errors).length

  const update = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value }
      if (key === 'areaCount') {
        const count = Math.max(0, Number(value) || 0)
        next.initial4G = Math.min(Number(current.initial4G) || 0, count)
      }
      if (key === 'initial4G') {
        next.initial4G = Math.max(0, Math.min(Number(value) || 0, Number(current.areaCount) || 0))
      }
      return next
    })
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validate = () => {
    const nextErrors = validateOptimizationConfig(form)
    setErrors(nextErrors)
    setAttempted(true)
    if (Object.keys(nextErrors).length) {
      addToast({
        type: 'error',
        title: 'Check your configuration',
        message: `${Object.keys(nextErrors).length} field${
          Object.keys(nextErrors).length > 1 ? 's need' : ' needs'
        } attention before continuing.`,
      })
      return false
    }
    return true
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      await saveConfig(form)
      addToast({
        type: 'success',
        title: 'Configuration saved',
        message: 'The optimization parameters are ready for the MOA engine.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setForm(defaultOptimizationConfig)
    resetConfig()
    setErrors({})
    setAttempted(false)
    addToast({
      type: 'info',
      title: 'Configuration reset',
      message: 'Default optimization constraints have been restored.',
    })
  }

  const handleStart = async () => {
    if (!validate()) return
    setStarting(true)
    try {
      await saveConfig(form)
      startOptimization(form)
      navigate('/moa')
    } finally {
      setStarting(false)
    }
  }

  const setSlider = (key, value) => update(key, Number(value))

  return (
    <div className="space-y-5">
      <PageHeader
        title="Optimization Configuration"
        subtitle="Configure network resources and environmental and quality requirements before running optimization."
        badge={<Badge tone="amber" dot>Demo configuration</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={RotateCcw} onClick={handleReset}>
              Reset
            </Button>
            <Button variant="secondary" icon={Save} onClick={handleSave} loading={saving}>
              Save configuration
            </Button>
          </>
        }
      />

      {attempted && errorCount > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 animate-fade-in">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <span className="font-semibold">Configuration incomplete.</span> Resolve the highlighted
            fields before starting the optimization. {errorCount} issue
            {errorCount > 1 ? 's' : ''} found.
          </p>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_348px]">
        <div className="space-y-5">
          {/* A — Network configuration */}
          <Section
            letter="A"
            title="Network configuration"
            subtitle="Define the deployment scope, resource envelope and starting technology mix."
            icon={Network}
            tone="blue"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Number of geographical areas"
                required
                error={errors.areaCount}
                hint={`${currentMetrics.areaCount} areas currently exist in this workspace.`}
              >
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={form.areaCount}
                  onChange={(event) => update('areaCount', event.target.value)}
                  invalid={Boolean(errors.areaCount)}
                />
              </Field>
              <Field label="Network scope" hint="Used to scope the backend optimization job.">
                <Select value={form.scope} onChange={(event) => update('scope', event.target.value)}>
                  <option value="All areas">All areas</option>
                  <option value="Central region">Central region</option>
                  <option value="Western region">Western region</option>
                  <option value="Eastern region">Eastern region</option>
                  <option value="Northern region">Northern region</option>
                  <option value="Southern region">Southern region</option>
                </Select>
              </Field>
              <Field
                label="Available network resource budget"
                required
                error={errors.resourceBudget}
                hint="Total radio resource units shared by all deployment decisions."
                className="sm:col-span-2"
              >
                <div className="relative">
                  <Cpu className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="number"
                    min="100"
                    step="10"
                    value={form.resourceBudget}
                    onChange={(event) => update('resourceBudget', event.target.value)}
                    className="pl-9 pr-16"
                    invalid={Boolean(errors.resourceBudget)}
                  />
                  <InlineSuffix>units</InlineSuffix>
                </div>
              </Field>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-slate-400" />
                    <p className="text-[12px] font-semibold text-slate-800">Initial 4G/5G deployment</p>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Starting assignment before the optimizer runs
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-blue-700">
                    <Signal className="h-3 w-3" /> {initial4G} × 4G
                  </span>
                  <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-violet-700">
                    <RadioTower className="h-3 w-3" /> {initial5G} × 5G
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                  style={{ width: `${areaCount ? (initial4G / areaCount) * 100 : 0}%` }}
                />
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-600 transition-all duration-300"
                  style={{ width: `${areaCount ? (initial5G / areaCount) * 100 : 0}%` }}
                />
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[9.5px] font-medium text-slate-400">
                  <span>0% 4G</span>
                  <span>Starting split</span>
                  <span>100% 5G</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={areaCount || 1}
                  value={initial4G}
                  style={{
                    '--range-progress': `${areaCount ? (initial4G / areaCount) * 100 : 0}%`,
                  }}
                  onChange={(event) => setSlider('initial4G', event.target.value)}
                  className="mt-2"
                  aria-label="Initial 4G area count"
                />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="field-label mb-1 text-[10px]">4G areas</label>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-sm bg-blue-500" />
                    <Input
                      type="number"
                      min="0"
                      max={areaCount}
                      value={initial4G}
                      onChange={(event) => update('initial4G', event.target.value)}
                      className="h-9 text-xs"
                      invalid={Boolean(errors.initial4G)}
                    />
                  </div>
                </div>
                <div>
                  <label className="field-label mb-1 text-[10px]">5G areas</label>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-sm bg-violet-500" />
                    <div className="flex h-9 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 text-xs">
                      <span className="font-semibold text-slate-700">{initial5G}</span>
                      <span className="text-[9px] font-medium text-slate-400">auto-balanced</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* B — Environmental constraints */}
          <Section
            letter="B"
            title="Environmental constraints"
            subtitle="Bound the carbon footprint and energy envelope of the recommended deployment."
            icon={Leaf}
            tone="emerald"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Maximum environmental impact"
                required
                error={errors.maxEnvironmentalImpact}
                hint="Total permitted carbon impact for the deployment."
              >
                <div className="relative">
                  <Leaf className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-500" />
                  <Input
                    type="number"
                    min="50"
                    step="10"
                    value={form.maxEnvironmentalImpact}
                    onChange={(event) => update('maxEnvironmentalImpact', event.target.value)}
                    className="pl-9 pr-20"
                    invalid={Boolean(errors.maxEnvironmentalImpact)}
                  />
                  <InlineSuffix>tCO₂e</InlineSuffix>
                </div>
              </Field>
              <Field
                label="Maximum energy consumption"
                required
                error={errors.maxEnergyConsumption}
                hint="Hard ceiling for total monthly network energy."
              >
                <div className="relative">
                  <Zap className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-500" />
                  <Input
                    type="number"
                    min="50"
                    step="10"
                    value={form.maxEnergyConsumption}
                    onChange={(event) => update('maxEnergyConsumption', event.target.value)}
                    className="pl-9 pr-16"
                    invalid={Boolean(errors.maxEnergyConsumption)}
                  />
                  <InlineSuffix>MWh</InlineSuffix>
                </div>
              </Field>
            </div>

            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                    <Gauge className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[12px] font-semibold text-slate-800">Projected budget usage</p>
                </div>
                <Badge
                  tone={envUsage > 100 || energyUsage > 100 ? 'rose' : envUsage > 85 ? 'amber' : 'emerald'}
                  dot
                >
                  {envUsage > 100 || energyUsage > 100 ? 'Budget exceeded' : 'Within budget'}
                </Badge>
              </div>
              <div className="mt-4 space-y-3.5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10.5px] font-medium text-slate-600">
                      Environmental impact
                    </span>
                    <span className="text-[10px] font-semibold text-slate-700">
                      {formatNumber(currentMetrics.impact)} / {formatNumber(form.maxEnvironmentalImpact || 0)} tCO₂e
                    </span>
                  </div>
                  <ProgressBar
                    value={Math.min(envUsage, 100)}
                    tone={envUsage > 100 ? 'rose' : envUsage > 85 ? 'amber' : 'emerald'}
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10.5px] font-medium text-slate-600">
                      Energy consumption
                    </span>
                    <span className="text-[10px] font-semibold text-slate-700">
                      {formatNumber(currentMetrics.energy)} / {formatNumber(form.maxEnergyConsumption || 0)} MWh
                    </span>
                  </div>
                  <ProgressBar
                    value={Math.min(energyUsage, 100)}
                    tone={energyUsage > 100 ? 'rose' : energyUsage > 85 ? 'amber' : 'amber'}
                  />
                </div>
              </div>
              <p className="mt-3 text-[9.5px] text-slate-400">
                Current measured footprint. The optimizer must not generate a configuration above
                these ceilings.
              </p>
            </div>
          </Section>

          {/* C — Quality constraints */}
          <Section
            letter="C"
            title="Quality constraints"
            subtitle="Set the minimum service level every candidate deployment must satisfy."
            icon={ShieldCheck}
            tone="amber"
          >
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[12px] font-semibold text-slate-800">Quality threshold</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Minimum average network quality accepted by the optimizer
                  </p>
                </div>
                <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700">
                  {form.minNetworkQuality} / 100
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={form.minNetworkQuality}
                style={{ '--range-progress': `${form.minNetworkQuality}%` }}
                onChange={(event) => setSlider('minNetworkQuality', event.target.value)}
                className="mt-4"
                aria-label="Minimum network quality"
              />
              <div className="mt-1.5 flex items-center justify-between text-[9px] font-medium text-slate-400">
                <span>0 · Best effort</span>
                <span>Current average: {currentMetrics.quality.toFixed(1)}</span>
                <span>100 · Maximum</span>
              </div>
              {errors.minNetworkQuality && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.minNetworkQuality}</p>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Minimum acceptable quality per area"
                required
                error={errors.minAreaQuality}
                hint="Areas below this floor receive a feasibility penalty."
              >
                <div className="relative">
                  <Gauge className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={form.minAreaQuality}
                    onChange={(event) => update('minAreaQuality', event.target.value)}
                    className="pl-9 pr-12"
                    invalid={Boolean(errors.minAreaQuality)}
                  />
                  <InlineSuffix>/ 100</InlineSuffix>
                </div>
              </Field>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Current network
                  </span>
                  <span
                    className={classNames(
                      'text-[9px] font-bold',
                      currentMetrics.quality >= form.minNetworkQuality
                        ? 'text-emerald-600'
                        : 'text-amber-600',
                    )}
                  >
                    {currentMetrics.quality >= form.minNetworkQuality ? 'PASS' : 'BELOW FLOOR'}
                  </span>
                </div>
                <p className="mt-2 text-xl font-bold text-slate-900">
                  {currentMetrics.quality.toFixed(1)}
                  <span className="ml-1 text-[10px] font-medium text-slate-400">avg. quality</span>
                </p>
                <p className="mt-1 text-[9.5px] text-slate-400">
                  The target deployment must exceed {form.minNetworkQuality} on average.
                </p>
              </div>
            </div>
          </Section>

          {/* D — MOA parameters */}
          <Section
            letter="D"
            title="MOA parameters"
            subtitle="Control the Mother Optimization Algorithm search behavior for this run."
            icon={BrainCircuit}
            tone="violet"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Population size"
                required
                error={errors.populationSize}
                hint="Number of candidate deployment plans per iteration."
              >
                <Input
                  type="number"
                  min="5"
                  max="200"
                  value={form.populationSize}
                  onChange={(event) => update('populationSize', event.target.value)}
                  invalid={Boolean(errors.populationSize)}
                />
              </Field>
              <Field
                label="Maximum iterations"
                required
                error={errors.maxIterations}
                hint="Upper bound for the optimization loop."
              >
                <Input
                  type="number"
                  min="10"
                  max="1000"
                  value={form.maxIterations}
                  onChange={(event) => update('maxIterations', event.target.value)}
                  invalid={Boolean(errors.maxIterations)}
                />
              </Field>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Mutation rate"
                error={errors.mutationRate}
                hint="Diversity of new 4G/5G assignments."
              >
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={form.mutationRate}
                    style={{ '--range-progress': `${form.mutationRate * 100}%` }}
                    onChange={(event) => setSlider('mutationRate', event.target.value)}
                    className="flex-1"
                  />
                  <span className="w-11 text-right text-[11px] font-bold text-slate-700">
                    {Math.round(form.mutationRate * 100)}%
                  </span>
                </div>
              </Field>
              <Field label="Crossover rate" hint="Knowledge transfer between candidates.">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={form.crossoverRate}
                    style={{ '--range-progress': `${form.crossoverRate * 100}%` }}
                    onChange={(event) => setSlider('crossoverRate', event.target.value)}
                    className="flex-1"
                  />
                  <span className="w-11 text-right text-[11px] font-bold text-slate-700">
                    {Math.round(form.crossoverRate * 100)}%
                  </span>
                </div>
              </Field>
              <Field
                label="Constraint handling"
                hint="How infeasible candidates are treated."
              >
                <Select
                  value={form.constraintMode}
                  onChange={(event) => update('constraintMode', event.target.value)}
                >
                  <option value="Strict">Strict — hard boundaries</option>
                  <option value="Penalty">Penalty — weighted fitness</option>
                  <option value="Repair">Repair — project to feasible set</option>
                </Select>
              </Field>
              <div className="rounded-xl border border-slate-200 p-3.5">
                <Toggle
                  checked={form.earlyStopping}
                  onChange={(checked) => update('earlyStopping', checked)}
                  label="Early stopping"
                  description="Stop when fitness improvement stalls."
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2 rounded-xl border border-violet-100 bg-violet-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="h-3.5 w-3.5 text-violet-600" />
                <p className="text-[10.5px] text-slate-600">
                  Estimated search effort
                  <span className="ml-1.5 font-bold text-slate-800">
                    {formatNumber(estimatedEvaluations)} candidate evaluations
                  </span>
                </p>
              </div>
              <span className="text-[9.5px] font-medium text-violet-500">
                {form.populationSize} candidates × {form.maxIterations} iterations
              </span>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <p className="text-[9.5px] leading-relaxed text-amber-800/80">
                <span className="font-semibold">Demo mode.</span> These controls are validated in the
                UI and sent to the service layer. MOA calculation runs as a local simulation until
                the Python backend is connected.
              </p>
            </div>
          </Section>

          <div className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-[10px] text-slate-400 shadow-card sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5">
              <Database className="h-3 w-3" />
              Configuration will POST to <span className="font-mono text-slate-500">/api/optimization/configure</span>
            </p>
            <p className="flex items-center gap-1.5 text-emerald-600">
              <CheckCircle2 className="h-3 w-3" />
              Local draft stored securely in this browser
            </p>
          </div>
        </div>

        {/* Sticky run summary */}
        <div className="space-y-4 xl:sticky xl:top-[92px]">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-[#0c1d36] to-[#182d4f] p-5 text-white shadow-[0_24px_48px_-24px_rgba(8,21,42,0.75)]">
            <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-35" />
            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-blue-300">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold">Run summary</p>
                    <p className="text-[9px] text-slate-500">Ready to optimize</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[8.5px] font-bold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  VALID
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Areas', value: areaCount, suffix: 'in scope' },
                  { label: 'Start split', value: `${initial4G}G / ${initial5G}5G`, suffix: '' },
                  { label: 'Population', value: form.populationSize, suffix: 'candidates' },
                  { label: 'Iterations', value: form.maxIterations, suffix: 'max' },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                    <p className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">{item.value}</p>
                    {item.suffix && <p className="text-[8px] text-slate-500">{item.suffix}</p>}
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[9px]">
                    <span className="text-slate-400">Environmental budget</span>
                    <span className="font-semibold text-slate-300">{Math.min(envUsage, 999).toFixed(0)}%</span>
                  </div>
                  <ProgressBar
                    value={Math.min(envUsage, 100)}
                    tone={envUsage > 100 ? 'rose' : envUsage > 85 ? 'amber' : 'emerald'}
                    size="sm"
                    trackClassName="bg-white/10"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[9px]">
                    <span className="text-slate-400">Energy ceiling</span>
                    <span className="font-semibold text-slate-300">{Math.min(energyUsage, 999).toFixed(0)}%</span>
                  </div>
                  <ProgressBar
                    value={Math.min(energyUsage, 100)}
                    tone={energyUsage > 100 ? 'rose' : 'amber'}
                    size="sm"
                    trackClassName="bg-white/10"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[9px]">
                    <span className="text-slate-400">Quality floor</span>
                    <span className="font-semibold text-slate-300">{form.minNetworkQuality} / 100</span>
                  </div>
                  <ProgressBar
                    value={Number(form.minNetworkQuality)}
                    tone="violet"
                    size="sm"
                    trackClassName="bg-white/10"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="h-3.5 w-3.5 text-violet-300" />
                  <span className="text-[9.5px] text-slate-400">Search evaluations</span>
                </div>
                <span className="text-[11px] font-bold text-white">
                  {formatNumber(estimatedEvaluations)}
                </span>
              </div>

              <Button
                variant="white"
                size="lg"
                className="mt-5 w-full bg-white text-navy-900 hover:bg-blue-50"
                icon={Play}
                loading={starting}
                onClick={handleStart}
              >
                Start optimization
              </Button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                  icon={Save}
                  onClick={handleSave}
                  loading={saving}
                >
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                  icon={RotateCcw}
                  onClick={handleReset}
                >
                  Reset
                </Button>
              </div>

              <p className="mt-3 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-slate-500">
                <Info className="mt-0.5 h-3 w-3 shrink-0" />
                Starts a clearly-labelled UI simulation until the MOA backend is available.
              </p>
            </div>
          </div>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-slate-800">Backend integration</p>
              <Badge tone="amber" dot>
                Not connected
              </Badge>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2">
                <span className="text-[9px] font-medium text-slate-500">Configuration</span>
                <span className="font-mono text-[8.5px] text-slate-600">POST /configure</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2">
                <span className="text-[9px] font-medium text-slate-500">Execution</span>
                <span className="font-mono text-[8.5px] text-slate-600">POST /run</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="mt-3 flex w-full items-center justify-between rounded-lg border border-slate-200 px-2.5 py-2 text-[9.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Configure API connection
              <ArrowRight className="h-3 w-3" />
            </button>
          </Card>
        </div>
      </div>
    </div>
  )
}
