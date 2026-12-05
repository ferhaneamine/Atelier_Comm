import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilterX,
  Gauge,
  MapPinned,
  Pencil,
  Plus,
  RadioTower,
  RefreshCw,
  SearchX,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import Badge, { StatusBadge, TechnologyBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import SearchInput from '../components/ui/SearchInput'
import EmptyState from '../components/ui/EmptyState'
import Skeleton, { TableSkeleton } from '../components/ui/Skeleton'
import ProgressBar from '../components/ui/ProgressBar'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import AreaFormModal from '../components/areas/AreaFormModal'
import AreaDetailsModal from '../components/areas/AreaDetailsModal'
import { classNames, formatCompact, formatNumber } from '../utils/formatters'
import { exportCsv } from '../utils/export'

const PAGE_SIZE = 8

function MiniStat({ icon: Icon, label, value, hint, tone, accent }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  }
  return (
    <Card className="flex items-center gap-3.5 p-4">
      <span
        className={classNames(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          tones[tone] || tones.blue,
        )}
      >
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">{label}</p>
        <div className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[18px] font-bold leading-none text-slate-950">{value}</span>
          {accent && <span className="text-[10px] font-medium text-slate-400">{accent}</span>}
        </div>
        <p className="mt-1 truncate text-[9.5px] text-slate-400">{hint}</p>
      </div>
    </Card>
  )
}

export default function NetworkAreas() {
  const {
    areas,
    areasLoading,
    areasError,
    loadAreas,
    addArea,
    editArea,
    removeArea,
    config,
    areaMutationLoading,
    addToast,
  } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const focusId = searchParams.get('focus')

  const [search, setSearch] = useState('')
  const [techFilter, setTechFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [regionFilter, setRegionFilter] = useState('All')
  const [sortBy, setSortBy] = useState('id-asc')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editingArea, setEditingArea] = useState(null)
  const [detailsArea, setDetailsArea] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (regionFilter !== 'All' ? 1 : 0) +
    (sortBy !== 'id-asc' ? 1 : 0)

  useEffect(() => {
    setPage(1)
  }, [search, techFilter, statusFilter, regionFilter, sortBy])

  useEffect(() => {
    if (!focusId || !areas) return
    const found = areas.find((area) => area.id === focusId)
    if (found) setDetailsArea(found)
    setSearchParams({}, { replace: true })
  }, [focusId, areas, setSearchParams])

  const stats = useMemo(() => {
    const list = areas || []
    const fiveG = list.filter((area) => area.technology === '5G').length
    const avg = list.length
      ? list.reduce((sum, area) => sum + Number(area.quality || 0), 0) / list.length
      : 0
    return {
      total: list.length,
      fiveG,
      fiveGPercent: list.length ? Math.round((fiveG / list.length) * 100) : 0,
      avg,
      attention: list.filter(
        (area) => area.status === 'Underperforming' || area.quality < config.minNetworkQuality,
      ).length,
    }
  }, [areas, config.minNetworkQuality])

  const filteredAreas = useMemo(() => {
    const term = search.trim().toLowerCase()
    let result = (areas || []).filter((area) => {
      const matchesSearch =
        !term ||
        area.name.toLowerCase().includes(term) ||
        area.city.toLowerCase().includes(term) ||
        area.id.toLowerCase().includes(term) ||
        area.region.toLowerCase().includes(term)
      const matchesTech = techFilter === 'All' || area.technology === techFilter
      const matchesStatus = statusFilter === 'All' || area.status === statusFilter
      const matchesRegion = regionFilter === 'All' || area.region === regionFilter
      return matchesSearch && matchesTech && matchesStatus && matchesRegion
    })

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'quality-desc':
          return b.quality - a.quality
        case 'quality-asc':
          return a.quality - b.quality
        case 'users-desc':
          return b.users - a.users
        case 'energy-desc':
          return b.energy - a.energy
        case 'impact-desc':
          return b.environmentalImpact - a.environmentalImpact
        case 'name-asc':
          return a.name.localeCompare(b.name)
        default:
          return a.id.localeCompare(b.id)
      }
    })
    return result
  }, [areas, search, techFilter, statusFilter, regionFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredAreas.length / PAGE_SIZE))
  const pagedAreas = filteredAreas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasActiveFilters = techFilter !== 'All' || activeFilterCount > 0 || search.trim() !== ''

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const resetFilters = () => {
    setSearch('')
    setTechFilter('All')
    setStatusFilter('All')
    setRegionFilter('All')
    setSortBy('id-asc')
  }

  const openAdd = () => {
    setEditingArea(null)
    setFormOpen(true)
  }

  const openEdit = (area) => {
    setDetailsArea(null)
    setEditingArea(area)
    setFormOpen(true)
  }

  const handleSave = async (values) => {
    if (editingArea) {
      await editArea(editingArea.id, values)
    } else {
      await addArea(values)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await removeArea(deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // Toast is emitted by the app context.
    } finally {
      setDeleting(false)
    }
  }

  const handleExport = () => {
    exportCsv(
      'netoptim-network-areas.csv',
      filteredAreas,
      [
        { label: 'Area ID', key: 'id' },
        { label: 'Area name', key: 'name' },
        { label: 'City', key: 'city' },
        { label: 'Region', key: 'region' },
        { label: 'Population', key: 'population' },
        { label: 'Users', key: 'users' },
        { label: 'Traffic demand (%)', key: 'trafficDemand' },
        { label: 'Technology', key: 'technology' },
        { label: 'Quality', key: 'quality' },
        { label: 'Energy (MWh)', key: 'energy' },
        { label: 'Environmental impact', key: 'environmentalImpact' },
        { label: 'Status', key: 'status' },
      ],
    )
    addToast({
      type: 'success',
      title: 'Network areas exported',
      message: `${filteredAreas.length} areas downloaded as CSV.`,
    })
  }

  if (areasLoading && !areas) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Network Areas"
          subtitle="Manage the geographical footprint and 4G/5G technology assignment."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-2.5 w-24" />
                  <Skeleton className="h-4 w-14" />
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-5">
            <Skeleton className="h-4 w-36" />
          </div>
          <TableSkeleton rows={7} columns={8} />
        </Card>
      </div>
    )
  }

  if (areasError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Network Areas"
          subtitle="Manage the geographical footprint and 4G/5G technology assignment."
        />
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            Could not load network areas
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">{areasError}</p>
          <Button icon={RefreshCw} className="mt-5" onClick={loadAreas}>
            Retry
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Network Areas"
        subtitle="Manage the geographical footprint and 4G/5G technology assignment."
        badge={<Badge tone="blue">{stats.total} areas in scope</Badge>}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={handleExport}>
              Export
            </Button>
            <Button icon={Plus} onClick={openAdd}>
              Add new area
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniStat
          icon={MapPinned}
          label="Total areas"
          value={stats.total}
          hint="Across 5 regions"
          tone="blue"
        />
        <MiniStat
          icon={RadioTower}
          label="5G coverage"
          value={stats.fiveG}
          accent={`${stats.fiveGPercent}%`}
          hint={`${stats.total - stats.fiveG} areas still on 4G`}
          tone="violet"
        />
        <MiniStat
          icon={Gauge}
          label="Average quality"
          value={stats.avg.toFixed(1)}
          accent="/ 100"
          hint={`Floor configured at ${config.minNetworkQuality}`}
          tone="emerald"
        />
        <MiniStat
          icon={AlertTriangle}
          label="Needs attention"
          value={stats.attention}
          hint="Below quality threshold"
          tone={stats.attention > 0 ? 'amber' : 'emerald'}
        />
      </div>

      <Card className="p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by area, city, region or ID…"
            className="w-full xl:max-w-[340px]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1">
              {['All', '4G', '5G'].map((technology) => (
                <button
                  key={technology}
                  type="button"
                  onClick={() => setTechFilter(technology)}
                  className={classNames(
                    'rounded-lg px-3.5 py-1.5 text-[11px] font-semibold transition',
                    techFilter === technology
                      ? classNames(
                          'bg-white shadow-sm',
                          technology === '5G'
                            ? 'text-violet-700'
                            : technology === '4G'
                              ? 'text-blue-700'
                              : 'text-slate-800',
                        )
                      : 'text-slate-500 hover:text-slate-700',
                  )}
                >
                  {technology}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((value) => !value)}
              className={classNames(
                'focus-ring flex h-10 items-center gap-2 rounded-xl border px-3 text-[11.5px] font-semibold transition',
                filtersOpen || activeFilterCount > 0
                  ? 'border-brand-200 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[8px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={classNames('h-3 w-3 transition-transform', filtersOpen && 'rotate-180')}
              />
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="input-base h-9 text-[11.5px]"
              >
                {['All', 'Optimal', 'Monitoring', 'Underperforming', 'Maintenance'].map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All statuses' : status}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                Region
              </label>
              <select
                value={regionFilter}
                onChange={(event) => setRegionFilter(event.target.value)}
                className="input-base h-9 text-[11.5px]"
              >
                {['All', 'Central', 'Western', 'Eastern', 'Northern', 'Southern'].map((region) => (
                  <option key={region} value={region}>
                    {region === 'All' ? 'All regions' : region}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                Sort by
              </label>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="input-base h-9 text-[11.5px]"
              >
                <option value="id-asc">Area ID</option>
                <option value="name-asc">Area name</option>
                <option value="quality-desc">Highest quality</option>
                <option value="quality-asc">Lowest quality</option>
                <option value="users-desc">Most users</option>
                <option value="energy-desc">Highest energy</option>
                <option value="impact-desc">Highest impact</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button
                variant="ghost"
                size="sm"
                icon={FilterX}
                className="h-9 w-full border border-slate-200"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
              >
                Reset filters
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="table-shell">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-[15px] font-bold text-slate-900">All network areas</h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-semibold text-slate-500">
              {filteredAreas.length}
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            Click an action to inspect or manage an area
          </p>
        </div>

        {filteredAreas.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No network areas match"
            description="Try changing the search term or clearing the active filters."
            action={
              <Button variant="secondary" size="sm" icon={FilterX} onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1230px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {[
                      'Area ID',
                      'Area',
                      'Population',
                      'Users',
                      'Traffic',
                      'Technology',
                      'Quality',
                      'Energy',
                      'Impact',
                      'Status',
                      'Actions',
                    ].map((heading) => (
                      <th
                        key={heading}
                        className={classNames(
                          'whitespace-nowrap px-4 py-3 text-[9px] font-bold uppercase tracking-[0.11em] text-slate-400 first:pl-5',
                          heading === 'Actions' && 'text-right last:pr-5',
                        )}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedAreas.map((area) => {
                    const impactTone =
                      area.environmentalImpact > 30
                        ? 'text-rose-600'
                        : area.environmentalImpact > 18
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                    const impactDot =
                      area.environmentalImpact > 30
                        ? 'bg-rose-500'
                        : area.environmentalImpact > 18
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    return (
                      <tr key={area.id} className="group transition hover:bg-slate-50/70">
                        <td className="pl-5 pr-4 py-3.5">
                          <span className="rounded-md bg-slate-100 px-1.5 py-1 font-mono text-[9.5px] font-semibold text-slate-500">
                            {area.id}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-white group-hover:text-brand-600 group-hover:shadow-sm">
                              <MapPinned className="h-3.5 w-3.5" />
                            </span>
                            <div>
                              <p className="text-[11.5px] font-semibold text-slate-800">{area.name}</p>
                              <p className="mt-0.5 text-[9.5px] text-slate-400">
                                {area.city} · {area.region}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[11px] text-slate-600">
                          {formatNumber(area.population)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                            <Users className="h-3 w-3 text-slate-400" />
                            {formatCompact(area.users)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={classNames(
                                  'h-full rounded-full',
                                  area.trafficDemand > 80
                                    ? 'bg-rose-500'
                                    : area.trafficDemand > 60
                                      ? 'bg-amber-500'
                                      : 'bg-blue-500',
                                )}
                                style={{ width: `${area.trafficDemand}%` }}
                              />
                            </div>
                            <span className="text-[10.5px] font-semibold text-slate-600">
                              {area.trafficDemand}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <TechnologyBadge technology={area.technology} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex w-[84px] items-center gap-2">
                            <ProgressBar
                              value={area.quality}
                              tone={
                                area.quality < 70
                                  ? 'rose'
                                  : area.quality < 80
                                    ? 'amber'
                                    : 'emerald'
                              }
                              size="xs"
                              className="flex-1"
                            />
                            <span className="w-5 text-right text-[10.5px] font-semibold text-slate-700">
                              {area.quality}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[11px] font-medium text-slate-600">
                          {area.energy} <span className="text-[9px] text-slate-400">MWh</span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className={classNames('inline-flex items-center gap-1.5 text-[11px] font-semibold', impactTone)}>
                            <span className={classNames('h-1.5 w-1.5 rounded-full', impactDot)} />
                            {area.environmentalImpact}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={area.status} />
                        </td>
                        <td className="py-3.5 pl-4 pr-5">
                          <div className="flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => setDetailsArea(area)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                              title={`View ${area.name}`}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(area)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-600"
                              title={`Edit ${area.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(area)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title={`Delete ${area.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[10px] text-slate-400">
                Showing <span className="font-semibold text-slate-600">{(page - 1) * PAGE_SIZE + 1}</span>–
                <span className="font-semibold text-slate-600">
                  {Math.min(page * PAGE_SIZE, filteredAreas.length)}
                </span>{' '}
                of <span className="font-semibold text-slate-600">{filteredAreas.length}</span> areas
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                {Array.from({ length: totalPages }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setPage(index + 1)}
                    className={classNames(
                      'flex h-7 min-w-7 items-center justify-center rounded-lg border px-2 text-[10px] font-semibold transition',
                      page === index + 1
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50',
                    )}
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page === totalPages}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <AreaFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingArea(null)
        }}
        area={editingArea}
        onSave={handleSave}
      />

      <AreaDetailsModal
        area={detailsArea}
        open={Boolean(detailsArea)}
        onClose={() => setDetailsArea(null)}
        onEdit={openEdit}
        threshold={config.minNetworkQuality}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleteTarget?.name || 'network area'}?`}
        description={`This will remove ${deleteTarget?.id || 'the area'} and its deployment data from the current workspace. This action cannot be undone.`}
        confirmLabel="Delete area"
        loading={deleting || areaMutationLoading}
      />
    </div>
  )
}
