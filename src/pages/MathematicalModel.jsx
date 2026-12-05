import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Gauge,
  GraduationCap,
  Info,
  Layers,
  Leaf,
  Package,
  Play,
  Printer,
  Scale,
  ShieldCheck,
  Sigma,
  Signal,
  SlidersHorizontal,
  Sparkles,
  Target,
  Weight,
  Zap,
} from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Card, CardHeader } from '../components/ui/Card'
import ProgressBar from '../components/ui/ProgressBar'
import { classNames, formatPercent } from '../utils/formatters'
import { printPage } from '../utils/export'

function Equation({ children, className = '' }) {
  return (
    <div
      className={classNames(
        'overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 font-serif text-[15px] leading-relaxed text-slate-800',
        className,
      )}
    >
      {children}
    </div>
  )
}

function ObjectiveTerm({ symbol, title, description }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3.5">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 font-serif text-[13px] font-bold text-blue-700">
          {symbol}
        </span>
        <p className="text-[11px] font-semibold text-slate-800">{title}</p>
      </div>
      <p className="mt-1.5 text-[9.5px] leading-relaxed text-slate-500">{description}</p>
    </div>
  )
}

export default function MathematicalModel() {
  const navigate = useNavigate()
  const [exampleTechnology, setExampleTechnology] = useState('4G')

  const example =
    exampleTechnology === '4G'
      ? { x: 0, quality: 74, energy: 28, impact: 22, resource: 38 }
      : { x: 1, quality: 91, energy: 54, impact: 38, resource: 71 }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mathematical Model"
        subtitle="A clear formulation of the 4G/5G network deployment problem for review and presentation."
        badge={<Badge tone="blue">Optimization formulation</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={Printer} onClick={printPage} className="no-print">
              Print / PDF
            </Button>
            <Button icon={Play} onClick={() => navigate('/optimization')} className="no-print">
              Configure optimization
            </Button>
          </>
        }
      />

      {/* Hero formulation */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-[#0b1d38] to-[#1a2e52] p-6 shadow-[0_24px_52px_-28px_rgba(8,21,42,0.8)] sm:p-7">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-blue-300">
                <Sigma className="h-3.5 w-3.5" />
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-300/80">
                Constrained binary optimization
              </span>
            </div>
            <h2 className="mt-4 text-balance text-2xl font-bold leading-tight tracking-[-0.035em] text-white sm:text-[28px]">
              Choose the strongest 4G/5G configuration the budget can sustain.
            </h2>
            <p className="mt-2.5 max-w-xl text-[12px] leading-relaxed text-slate-400">
              Every geographical area receives one binary technology decision. The goal is to
              maximize aggregate network quality without exceeding environmental, energy, resource or
              service-quality limits.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/[0.08] bg-white/[0.045] px-2.5 py-1.5 text-[9.5px] font-medium text-slate-300">
                N areas · N binary choices
              </span>
              <span className="rounded-lg border border-white/[0.08] bg-white/[0.045] px-2.5 py-1.5 text-[9.5px] font-medium text-slate-300">
                4 coupled constraints
              </span>
              <span className="rounded-lg border border-white/[0.08] bg-white/[0.045] px-2.5 py-1.5 text-[9.5px] font-medium text-slate-300">
                Maximize quality
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.15em] text-slate-500">
              Objective function
            </p>
            <div className="mt-3 overflow-x-auto whitespace-nowrap font-serif text-[17px] text-white">
              maximize&nbsp;
              <span className="text-blue-300">Q(x)</span>
              <span className="mx-2">=</span>
              <span className="relative inline-flex flex-col items-center align-middle">
                <span className="text-[10px] leading-none text-slate-400">N</span>
                <span className="text-2xl leading-none text-violet-300">Σ</span>
                <span className="text-[10px] leading-none text-slate-400">i = 1</span>
              </span>
              <span className="ml-1 text-blue-200">
                q<sub>i</sub>(x<sub>i</sub>)
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-navy-950/40 px-3 py-2.5">
              <span className="font-serif text-lg text-white">
                x<sub>i</sub>
              </span>
              <span className="text-slate-500">∈</span>
              <span className="font-serif text-lg text-white">{'{0, 1}'}</span>
              <span className="ml-auto text-[9px] leading-relaxed text-slate-400">
                0 → 4G
                <br />1 → 5G
              </span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[9px] text-slate-500">
              <Info className="h-3 w-3" />
              Subject to environmental, energy, resource and quality constraints.
            </div>
          </div>
        </div>
      </div>

      {/* Variables + objective */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader
            title="Decision variables"
            subtitle="One technology is selected for each geographical area"
            action={<Badge tone="blue">Binary</Badge>}
          />
          <div className="p-5">
            <Equation>
              x<sub>i</sub> = 0 → area i uses <span className="font-semibold text-blue-700">4G</span>
              <br />
              x<sub>i</sub> = 1 → area i uses <span className="font-semibold text-violet-700">5G</span>
            </Equation>
            <p className="mt-3 text-[10.5px] leading-relaxed text-slate-500">
              The complete deployment is a binary vector{' '}
              <span className="font-serif text-slate-700">
                x = (x<sub>1</sub>, x<sub>2</sub>, …, x<sub>N</sub>)
              </span>{' '}
              where N is the number of geographical areas.
            </p>

            <div className="mt-4">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Interactive example · Area 03
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    value: '4G',
                    binary: 'x₃ = 0',
                    icon: Signal,
                    active: 'border-blue-500 bg-blue-50/70 text-blue-700',
                  },
                  {
                    value: '5G',
                    binary: 'x₃ = 1',
                    icon: Target,
                    active: 'border-violet-500 bg-violet-50/70 text-violet-700',
                  },
                ].map((item) => {
                  const Icon = item.icon
                  const selected = exampleTechnology === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setExampleTechnology(item.value)}
                      className={classNames(
                        'rounded-xl border p-3 text-left transition',
                        selected
                          ? `${item.active} ring-2 ring-current/10`
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4" />
                        <span className="font-serif text-[11px] font-semibold">{item.binary}</span>
                      </div>
                      <p className="mt-2 text-[11.5px] font-bold">{item.value} technology</p>
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                {[
                  { label: 'Quality', value: example.quality },
                  { label: 'Energy', value: `${example.energy} MWh` },
                  { label: 'Impact', value: example.impact },
                  { label: 'Resource', value: example.resource },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-[7.5px] font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[10.5px] font-bold text-slate-800">{item.value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[8.5px] text-slate-400">
                Illustrative values for area 03. Switching technology changes both value and cost.
              </p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            title="Objective function"
            subtitle="Maximize the aggregate quality of the selected deployment"
            action={<Badge tone="emerald" icon={Target}>Maximize</Badge>}
          />
          <div className="p-5">
            <Equation className="text-center">
              <span className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                maximize
              </span>{' '}
              <span className="font-semibold text-slate-900">
                Q(x) ={' '}
                <span className="relative inline-flex flex-col items-center align-middle">
                  <span className="text-[9px] leading-none text-slate-400">N</span>
                  <span className="text-xl leading-none text-blue-600">Σ</span>
                  <span className="text-[9px] leading-none text-slate-400">i = 1</span>
                </span>{' '}
                q<sub>i</sub>(x<sub>i</sub>)
              </span>
            </Equation>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              <ObjectiveTerm
                symbol="qᵢ"
                title="Area quality"
                description="Measured quality for area i under the selected technology."
              />
              <ObjectiveTerm
                symbol="xᵢ"
                title="Binary assignment"
                description="The 4G or 5G choice made for the area."
              />
              <ObjectiveTerm
                symbol="Q"
                title="Total quality"
                description="Aggregate network quality across all N areas."
              />
            </div>

            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-[10px] font-semibold text-blue-900">Expanded form</p>
                  <p className="mt-1.5 font-serif text-[13px] leading-relaxed text-slate-700">
                    Q(x) = (1 − x<sub>i</sub>) · q<sub>i</sub><sup>4G</sup> + x
                    <sub>i</sub> · q<sub>i</sub><sup>5G</sup>
                  </p>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-blue-800/70">
                    When x<sub>i</sub> = 0, only the 4G quality term remains. When x
                    <sub>i</sub> = 1, only the 5G quality term remains.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Constraints */}
      <Card>
        <CardHeader
          title="Constraints"
          subtitle="A configuration is only deployable if it remains inside all limits"
          action={<Badge tone="amber" icon={ShieldCheck}>Feasibility</Badge>}
        />
        <div className="p-5">
          <div className="grid gap-3 lg:grid-cols-2">
            {[
              {
                title: 'Environmental budget',
                icon: Leaf,
                tone: 'emerald',
                formula: 'Σ eᵢ(xᵢ) ≤ E max',
                description:
                  'The sum of the environmental impact of every deployment choice must remain below the permitted carbon budget.',
                config: 'Maximum environmental impact',
              },
              {
                title: 'Energy ceiling',
                icon: Zap,
                tone: 'amber',
                formula: 'Σ cᵢ(xᵢ) ≤ C max',
                description:
                  'The total monthly energy consumed by active 4G and 5G infrastructure cannot exceed the network energy ceiling.',
                config: 'Maximum energy consumption',
              },
              {
                title: 'Resource envelope',
                icon: Cpu,
                tone: 'blue',
                formula: 'Σ rᵢ(xᵢ) ≤ R max',
                description:
                  'Radio, spectrum and deployment resources are finite. The selected technology mix must fit within the available budget.',
                config: 'Available network resource budget',
              },
              {
                title: 'Quality floor',
                icon: Gauge,
                tone: 'violet',
                formula: '(1/N) Σ qᵢ(xᵢ) ≥ Q min',
                description:
                  'The average quality must meet the required threshold, and each area should also satisfy its minimum service floor.',
                config: 'Minimum network quality',
              },
            ].map((constraint) => {
              const Icon = constraint.icon
              const tones = {
                emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                amber: 'bg-amber-50 text-amber-600 border-amber-100',
                blue: 'bg-blue-50 text-blue-600 border-blue-100',
                violet: 'bg-violet-50 text-violet-600 border-violet-100',
              }
              return (
                <div key={constraint.title} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={classNames(
                          'flex h-8 w-8 items-center justify-center rounded-lg border',
                          tones[constraint.tone],
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-[11.5px] font-bold text-slate-800">{constraint.title}</p>
                        <p className="text-[8.5px] font-medium uppercase tracking-wider text-slate-400">
                          {constraint.config}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                  <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 font-serif text-[13px] text-slate-700">
                    {constraint.formula}
                  </div>
                  <p className="mt-2 text-[9.5px] leading-relaxed text-slate-500">
                    {constraint.description}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-3 rounded-xl border border-navy-800 bg-navy-950 px-4 py-4">
            <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Full feasible set
            </p>
            <div className="mt-2 grid gap-x-8 gap-y-1.5 font-serif text-[12px] leading-relaxed text-slate-300 md:grid-cols-2">
              <p>Σ eᵢ(xᵢ) ≤ E<sub>max</sub> &nbsp;&nbsp; environmental budget</p>
              <p>Σ cᵢ(xᵢ) ≤ C<sub>max</sub> &nbsp;&nbsp; energy ceiling</p>
              <p>Σ rᵢ(xᵢ) ≤ R<sub>max</sub> &nbsp;&nbsp; resource budget</p>
              <p>minᵢ qᵢ(xᵢ) ≥ q<sub>min</sub> &nbsp;&nbsp; per-area floor</p>
              <p className="text-slate-400">
                (1/N) Σ qᵢ(xᵢ) ≥ Q<sub>min</sub> &nbsp;&nbsp; average quality
              </p>
              <p className="text-blue-300">xᵢ ∈ {'{0, 1}'} &nbsp;&nbsp; i = 1, …, N</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Knapsack analogy */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            title="The knapsack analogy"
            subtitle="A simple mental model for the same constrained decision"
            action={<Badge tone="violet" icon={Package}>0/1 knapsack</Badge>}
          />
          <div className="p-5">
            <p className="text-[10.5px] leading-relaxed text-slate-500">
              Imagine a backpack with limited capacity. Each area offers a 4G or 5G item with a
              quality reward and an environmental cost. You want the most valuable mix that still
              fits inside the capacity. That is exactly the structure of the deployment problem.
            </p>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
              <div className="grid grid-cols-[1.2fr_1fr_1fr] bg-slate-50 text-[8.5px] font-bold uppercase tracking-[0.1em] text-slate-400">
                <div className="px-3 py-2.5">Knapsack concept</div>
                <div className="px-3 py-2.5">Network equivalent</div>
                <div className="px-3 py-2.5">Symbol</div>
              </div>
              {[
                ['Knapsack capacity', 'Environmental / energy budget', 'E max, C max'],
                ['Items to choose', 'Deployment choices per area', 'xᵢ ∈ {0,1}'],
                ['Item value', 'Network quality improvement', 'qᵢ(xᵢ)'],
                ['Item weight', 'Energy / environmental impact', 'eᵢ, cᵢ'],
              ].map((row) => (
                <div
                  key={row[0]}
                  className="grid grid-cols-[1.2fr_1fr_1fr] border-t border-slate-100 text-[9.5px]"
                >
                  <div className="px-3 py-2.5 font-medium text-slate-600">{row[0]}</div>
                  <div className="px-3 py-2.5 text-slate-500">{row[1]}</div>
                  <div className="px-3 py-2.5 font-mono text-[8.5px] text-slate-500">{row[2]}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-violet-600">
                Standard knapsack form
              </p>
              <p className="mt-2 font-serif text-[14px] text-slate-800">
                maximize&nbsp; Σ v<sub>i</sub> y<sub>i</sub> &nbsp;&nbsp; subject to&nbsp; Σ w
                <sub>i</sub> y<sub>i</sub> ≤ W, &nbsp; y<sub>i</sub> ∈ {'{0, 1}'}
              </p>
              <p className="mt-1.5 text-[9px] leading-relaxed text-violet-800/70">
                v<sub>i</sub> is value, w<sub>i</sub> is weight and W is capacity. Our formulation
                extends this idea with multiple budgets and a quality constraint.
              </p>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader
            title="Capacity intuition"
            subtitle="Illustrative environmental budget allocation"
            action={<Badge tone="emerald">73% used</Badge>}
          />
          <div className="p-5">
            <div className="rounded-2xl bg-gradient-to-br from-navy-950 via-[#0c1d36] to-[#1a2e52] p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-emerald-300">
                    <Weight className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Knapsack capacity
                    </p>
                    <p className="text-[12px] font-bold text-white">420 tCO₂e</p>
                  </div>
                </div>
                <span className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 font-mono text-[8.5px] text-slate-300">
                  E max
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-slate-400">Current load</span>
                  <span className="font-bold text-white">303 / 420</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[8px] text-slate-500">
                  <span>Remaining 117 tCO₂e</span>
                  <span>117 units available</span>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {[
                { label: 'Al Olaya · 5G', value: 38, width: 84, tone: 'bg-violet-500' },
                { label: 'Dammam · 4G', value: 22, width: 48, tone: 'bg-blue-500' },
                { label: 'Abha · 4G → 5G', value: 30, width: 65, tone: 'bg-emerald-500' },
                { label: 'Jizan · 4G → 5G', value: 24, width: 52, tone: 'bg-amber-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2">
                  <span className={classNames('h-2 w-2 shrink-0 rounded-sm', item.tone)} />
                  <span className="min-w-0 flex-1 text-[9.5px] font-medium text-slate-600">
                    {item.label}
                  </span>
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                    <div className={classNames('h-full rounded-full', item.tone)} style={{ width: `${item.width}%` }} />
                  </div>
                  <span className="w-7 text-right text-[9px] font-semibold text-slate-500">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-slate-400">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              Illustrative only. The final cost of each technology is provided by the backend network
              model.
            </p>
          </div>
        </Card>
      </div>

      {/* From model to MOA */}
      <Card>
        <CardHeader
          title="From mathematical model to MOA"
          subtitle="How the frontend frames the problem for the Python optimization engine"
          action={<Badge tone="violet" icon={BrainCircuit}>Algorithm pipeline</Badge>}
        />
        <div className="p-5">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                step: '01',
                icon: SlidersHorizontal,
                title: 'Encode a candidate',
                description: 'Represent one deployment as a binary vector of 4G/5G decisions.',
              },
              {
                step: '02',
                icon: Gauge,
                title: 'Evaluate fitness',
                description: 'Compute quality value and apply penalties for environment, energy and quality violations.',
              },
              {
                step: '03',
                icon: BrainCircuit,
                title: 'Run MOA phases',
                description: 'Education, advice and upbringing update the candidate population across iterations.',
              },
              {
                step: '04',
                icon: ShieldCheck,
                title: 'Decode the best',
                description: 'Return the best feasible assignment and its measured constraint utilization.',
              },
            ].map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.step} className="relative rounded-xl border border-slate-200 p-4">
                  {index < 3 && (
                    <span className="absolute -right-2 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-300 xl:flex">
                      <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-xl font-extrabold text-slate-100">
                      {step.step}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] font-bold text-slate-800">{step.title}</p>
                  <p className="mt-1 text-[9.5px] leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[9.5px] text-amber-900/80">
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              The frontend does not implement the MOA math. All optimization values will come from
              the Python backend through the service layer.
            </p>
            <Badge tone="amber">Frontend scope</Badge>
          </div>
        </div>
      </Card>

      {/* Explainer card */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 p-5 text-white shadow-[0_20px_44px_-24px_rgba(37,99,235,0.7)] sm:p-6 xl:col-span-7">
          <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30" />
          <div className="relative">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-blue-100" />
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-100/80">
                Explain it in 60 seconds
              </p>
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight">
              Four ideas your professor should hear.
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                'Each geographical area has one binary decision: 4G or 5G.',
                'The objective maximizes aggregate network quality across all areas.',
                'Environmental, energy, resource and quality limits define feasibility.',
                'MOA searches the binary space and returns the best deployable plan.',
              ].map((item, index) => (
                <div key={item} className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.07] p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[9px] font-bold">
                    {index + 1}
                  </span>
                  <p className="text-[9.5px] leading-relaxed text-blue-50/90">{item}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[9px] text-blue-100/70">
              <span className="rounded-md bg-white/10 px-2 py-1">Binary decision variables</span>
              <span className="rounded-md bg-white/10 px-2 py-1">Multi-constraint optimization</span>
              <span className="rounded-md bg-white/10 px-2 py-1">Metaheuristic search</span>
            </div>
          </div>
        </div>

        <Card className="xl:col-span-5">
          <CardHeader
            title="Key definitions"
            subtitle="Shared vocabulary for the project defense"
            action={<BookOpen className="h-4 w-4 text-slate-400" />}
          />
          <div className="divide-y divide-slate-100">
            {[
              {
                term: 'Feasible configuration',
                definition: 'A deployment that satisfies every environmental, energy, resource and quality constraint.',
              },
              {
                term: 'Fitness',
                definition: 'The quality objective score after constraint penalties are applied by the optimizer.',
              },
              {
                term: 'Convergence',
                definition: 'The point where improvements become small and the search is considered complete.',
              },
              {
                term: 'Penalty',
                definition: 'A cost added to a candidate solution when it violates a constraint.',
              },
            ].map((item) => (
              <div key={item.term} className="px-5 py-3">
                <p className="text-[10px] font-bold text-slate-800">{item.term}</p>
                <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{item.definition}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
