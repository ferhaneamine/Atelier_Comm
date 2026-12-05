import { useEffect, useState } from 'react'
import { AlertCircle, MapPinned, Signal, RadioTower } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Field, Input, Select } from '../ui/Form'
import { validateArea } from '../../utils/validators'
import { classNames } from '../../utils/formatters'

const emptyArea = {
  name: '',
  city: '',
  region: 'Central',
  population: '',
  users: '',
  trafficDemand: 50,
  technology: '4G',
  quality: 75,
  energy: '',
  environmentalImpact: 20,
  status: 'Monitoring',
  coordinates: '',
}

export default function AreaFormModal({ open, onClose, area, onSave }) {
  const [values, setValues] = useState(emptyArea)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const isEditing = Boolean(area)

  useEffect(() => {
    if (!open) return
    setValues(area ? { ...emptyArea, ...area } : emptyArea)
    setErrors({})
    setSubmitError('')
  }, [open, area])

  const set = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateArea(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSaving(true)
    setSubmitError('')
    try {
      await onSave({
        ...values,
        population: Number(values.population),
        users: Number(values.users),
        trafficDemand: Number(values.trafficDemand),
        quality: Number(values.quality),
        energy: Number(values.energy),
        environmentalImpact: Number(values.environmentalImpact),
        uptime: area?.uptime ?? 99.9,
      })
      onClose()
    } catch (error) {
      setSubmitError(error.message || 'The area could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={isEditing ? `Edit ${area?.name}` : 'Add a network area'}
      subtitle={
        isEditing
          ? 'Update the footprint, technology and performance values for this area.'
          : 'Create a new geographical area and assign its current network technology.'
      }
      icon={MapPinned}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button form="area-form" type="submit" loading={saving} icon={isEditing ? Signal : MapPinned}>
            {isEditing ? 'Save changes' : 'Create area'}
          </Button>
        </>
      }
    >
      <form id="area-form" onSubmit={handleSubmit} className="px-5 py-5 sm:px-6">
        {submitError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {submitError}
          </div>
        )}

        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <Field label="Area name" required error={errors.name} className="sm:col-span-2">
            <Input
              value={values.name}
              onChange={(event) => set('name', event.target.value)}
              placeholder="e.g. Al Olaya"
              invalid={Boolean(errors.name)}
              autoFocus
            />
          </Field>
          <Field label="City" required error={errors.city}>
            <Input
              value={values.city}
              onChange={(event) => set('city', event.target.value)}
              placeholder="e.g. Riyadh"
              invalid={Boolean(errors.city)}
            />
          </Field>
          <Field label="Region" required error={errors.region}>
            <Select value={values.region} onChange={(event) => set('region', event.target.value)}>
              {['Central', 'Western', 'Eastern', 'Northern', 'Southern'].map((region) => (
                <option key={region} value={region}>
                  {region} region
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Population" required error={errors.population}>
            <Input
              type="number"
              min="0"
              value={values.population}
              onChange={(event) => set('population', event.target.value)}
              placeholder="218000"
              invalid={Boolean(errors.population)}
            />
          </Field>
          <Field label="Active users" required error={errors.users}>
            <Input
              type="number"
              min="0"
              value={values.users}
              onChange={(event) => set('users', event.target.value)}
              placeholder="186000"
              invalid={Boolean(errors.users)}
            />
          </Field>
          <Field label="Traffic demand" required error={errors.trafficDemand} hint="Relative busy-hour load, 0–100.">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={values.trafficDemand}
                style={{ '--range-progress': `${values.trafficDemand}%` }}
                onChange={(event) => set('trafficDemand', Number(event.target.value))}
                className="flex-1"
              />
              <span className="w-11 rounded-lg bg-slate-100 px-2 py-1 text-center text-xs font-bold text-slate-700">
                {values.trafficDemand}%
              </span>
            </div>
          </Field>
          <Field label="Network status" error={errors.status}>
            <Select value={values.status} onChange={(event) => set('status', event.target.value)}>
              {['Optimal', 'Monitoring', 'Underperforming', 'Maintenance'].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="my-5 border-t border-slate-100" />

        <div>
          <p className="field-label">Current technology</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                value: '4G',
                title: '4G LTE',
                description: 'Lower resource demand',
                icon: Signal,
                active: 'border-blue-500 bg-blue-50/70 ring-blue-500/10',
                iconActive: 'bg-blue-100 text-blue-600',
              },
              {
                value: '5G',
                title: '5G NR',
                description: 'Higher capacity & quality',
                icon: RadioTower,
                active: 'border-violet-500 bg-violet-50/70 ring-violet-500/10',
                iconActive: 'bg-violet-100 text-violet-600',
              },
            ].map((technology) => {
              const Icon = technology.icon
              const selected = values.technology === technology.value
              return (
                <button
                  key={technology.value}
                  type="button"
                  onClick={() => set('technology', technology.value)}
                  className={classNames(
                    'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all',
                    selected
                      ? `${technology.active} ring-2`
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                  )}
                >
                  <span
                    className={classNames(
                      'flex h-9 w-9 items-center justify-center rounded-lg',
                      selected ? technology.iconActive : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs font-bold text-slate-800">{technology.title}</span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">
                      {technology.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="my-5 border-t border-slate-100" />

        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <Field
            label="Network quality"
            required
            error={errors.quality}
            hint={`Current quality index: ${values.quality} / 100`}
          >
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={values.quality}
                style={{ '--range-progress': `${values.quality}%` }}
                onChange={(event) => set('quality', Number(event.target.value))}
                className="flex-1"
              />
              <span className="w-11 rounded-lg bg-slate-100 px-2 py-1 text-center text-xs font-bold text-slate-700">
                {values.quality}
              </span>
            </div>
          </Field>
          <Field label="Energy consumption (MWh)" required error={errors.energy}>
            <Input
              type="number"
              min="0"
              step="0.1"
              value={values.energy}
              onChange={(event) => set('energy', event.target.value)}
              placeholder="54"
              invalid={Boolean(errors.energy)}
            />
          </Field>
          <Field
            label="Environmental impact"
            required
            error={errors.environmentalImpact}
            hint="Monthly impact score in tCO₂e, 0–100."
          >
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={values.environmentalImpact}
              onChange={(event) => set('environmentalImpact', event.target.value)}
              placeholder="38"
              invalid={Boolean(errors.environmentalImpact)}
            />
          </Field>
          <Field label="Coordinates" hint="Optional reference for GIS integration.">
            <Input
              value={values.coordinates || ''}
              onChange={(event) => set('coordinates', event.target.value)}
              placeholder="24.7116° N, 46.6742° E"
            />
          </Field>
        </div>
      </form>
    </Modal>
  )
}
