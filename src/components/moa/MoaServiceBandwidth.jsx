import { Fragment } from 'react'
import { RadioTower } from 'lucide-react'
import { Card, CardHeader } from '../ui/Card'
import Badge from '../ui/Badge'
import { classNames } from '../../utils/formatters'

const ZONE_STYLES = [
  { dot: 'bg-cyan-500', bar: 'bg-cyan-500' },
  { dot: 'bg-blue-500', bar: 'bg-blue-500' },
  { dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  { dot: 'bg-violet-500', bar: 'bg-violet-500' },
  { dot: 'bg-amber-500', bar: 'bg-amber-500' },
]

const TECH_TONES = {
  '5G NR': 'blue',
  '4G LTE': 'violet',
  '4G/5G': 'emerald',
}

function buildGroups(rows, allocated) {
  const items = (rows || []).map((row) => ({
    sliceId: row.sliceId,
    name: row.name,
    technology: row.technology,
    zone: row.zone || 'Unassigned',
    antenna: row.antenna || 'ANT-01',
    demand: Number(row.bandwidth) || 0,
    used:
      row.bandwidthUsed !== null && row.bandwidthUsed !== undefined
        ? Number(row.bandwidthUsed)
        : null,
    pct:
      row.allocationPct !== null && row.allocationPct !== undefined
        ? Number(row.allocationPct)
        : null,
  }))

  const map = new Map()
  for (const item of items) {
    const key = `${item.zone}::${item.antenna}`
    if (!map.has(key)) {
      map.set(key, { zone: item.zone, antenna: item.antenna, services: [] })
    }
    map.get(key).services.push(item)
  }

  const valueOf = (item) => (allocated ? item.used ?? 0 : item.demand)
  const total = items.reduce((sum, item) => sum + valueOf(item), 0)
  const groups = [...map.values()]
  for (const group of groups) {
    group.total = group.services.reduce((sum, item) => sum + valueOf(item), 0)
    group.share = total > 0 ? (group.total / total) * 100 : 0
  }

  return { groups, total }
}

export default function MoaServiceBandwidth({
  rows = [],
  allocated = false,
  running = false,
  offline = false,
  demo = false,
  bMax,
}) {
  const { groups, total } = buildGroups(rows, allocated)

  const badge = running
    ? { tone: 'amber', label: 'Optimizing' }
    : allocated
      ? { tone: 'emerald', label: 'Live allocation' }
      : groups.length
        ? { tone: 'blue', label: 'Spectrum demand' }
        : { tone: 'slate', label: 'Awaiting data' }

  const modeLabel = allocated ? 'Allocated' : 'Demand'
  const capacity = Number(bMax)

  return (
    <Card className="animate-fade-up overflow-hidden">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
              <RadioTower className="h-3.5 w-3.5" />
            </span>
            Services &amp; Antenna Bandwidth
          </span>
        }
        subtitle={`Bandwidth per zone and per service across ${groups.length} antenna${
          groups.length === 1 ? '' : 's'
        } · ${rows.length} services.`}
        action={
          <div className="flex items-center gap-2">
            <Badge tone="slate">
              {rows.length} {rows.length === 1 ? 'service' : 'services'}
            </Badge>
            <Badge tone={badge.tone} dot>
              {badge.label}
            </Badge>
          </div>
        }
      />

      {!groups.length ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-12 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-100">
            <RadioTower className="h-5 w-5" />
          </span>
          <p className="text-xs font-semibold text-slate-600">No service catalogue loaded</p>
          <p className="max-w-sm text-[11px] leading-relaxed text-slate-400">
            {offline
              ? 'Start the MOMOA backend with “py -m backend” to load services and per-antenna bandwidth.'
              : 'Select a dataset and run MOA to see service-level bandwidth.'}
          </p>
        </div>
      ) : (
        <>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-slate-100 text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
                  <th className="px-5 py-2.5 font-semibold">Service</th>
                  <th className="px-3 py-2.5 font-semibold">Technology</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Demand</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Allocated</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Slice allocation</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((group, groupIndex) => {
                  const style = ZONE_STYLES[groupIndex % ZONE_STYLES.length]
                  return (
                    <Fragment key={`${group.zone}-${group.antenna}`}>
                      <tr className="border-y border-slate-100 bg-slate-50/80">
                        <td colSpan={5} className="px-5 py-2.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className={classNames('h-2 w-2 rounded-full', style.dot)} />
                            <span className="text-[11.5px] font-bold text-slate-800">
                              {group.zone}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              · {group.antenna}
                            </span>
                            <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 ring-1 ring-inset ring-slate-200 dark:ring-slate-700">
                              {group.services.length}{' '}
                              {group.services.length === 1 ? 'service' : 'services'}
                            </span>
                            <span className="ml-auto flex items-baseline gap-2">
                              <span className="text-[9px] uppercase tracking-wider text-slate-400">
                                {modeLabel}
                              </span>
                              <span className="text-[12px] font-bold tabular-nums text-slate-900">
                                {group.total.toFixed(1)} MHz
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {group.share.toFixed(0)}%
                              </span>
                            </span>
                          </div>
                          <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/60">
                            <div
                              className={classNames('h-full rounded-full', style.bar)}
                              style={{
                                width: `${Math.min(100, Math.max(2, group.share)).toFixed(1)}%`,
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                      {group.services.map((service) => (
                        <tr
                          key={`${service.sliceId}-${service.antenna}`}
                          className="border-b border-slate-100/70 transition last:border-0 hover:bg-slate-50/60 dark:border-slate-800/70"
                        >
                          <td className="px-5 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[9px] font-semibold text-slate-400">
                                {service.sliceId}
                              </span>
                              <span className="text-[11.5px] font-medium text-slate-700">
                                {service.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge tone={TECH_TONES[service.technology] || 'slate'}>
                              {service.technology}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5 text-right text-[11px] tabular-nums text-slate-500">
                            {service.demand.toFixed(1)} MHz
                          </td>
                          <td className="px-3 py-2.5 text-right text-[11px] font-bold tabular-nums text-slate-900">
                            {service.used !== null ? (
                              `${service.used.toFixed(1)} MHz`
                            ) : (
                              <span className="font-normal text-slate-300">—</span>
                            )}
                          </td>
                          <td className="px-5 py-2.5 text-right">
                            {service.pct !== null ? (
                              <div className="inline-flex items-center gap-2">
                                <span className="hidden h-1 w-12 overflow-hidden rounded-full bg-slate-100 sm:block">
                                  <span
                                    className={classNames(
                                      'block h-full rounded-full',
                                      style.bar,
                                    )}
                                    style={{
                                      width: `${Math.min(100, Math.max(2, service.pct)).toFixed(1)}%`,
                                    }}
                                  />
                                </span>
                                <span className="text-[10.5px] font-semibold tabular-nums text-slate-700">
                                  {service.pct.toFixed(0)}%
                                </span>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-300">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-[10px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {running
                ? 'Recalculating bandwidth allocation…'
                : demo
                  ? 'Demo fallback — allocated bandwidth requires the MOMOA backend'
                  : allocated
                    ? 'Allocated spectrum = bᵢ × xᵢ per slice'
                    : 'Spectrum demand at 100% allocation'}
            </span>
            <span>
              Total {modeLabel.toLowerCase()}:{' '}
              <b className="font-semibold text-slate-600">{total.toFixed(1)} MHz</b>
              {Number.isFinite(capacity) && capacity > 0
                ? ` · ${capacity.toFixed(0)} MHz capacity`
                : ''}
            </span>
          </div>
        </>
      )}
    </Card>
  )
}
