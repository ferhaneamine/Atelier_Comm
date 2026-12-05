import { useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Mail,
  MessageSquare,
  Monitor,
  Moon,
  Plug,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sun,
  UserRound,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { API_ENDPOINTS, checkBackendConnection, getApiBaseUrl, isMockMode } from '../services/api'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Card, CardHeader } from '../components/ui/Card'
import { Field, Input, Select, Toggle } from '../components/ui/Form'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Avatar from '../components/ui/Avatar'
import { classNames } from '../utils/formatters'

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserRound, description: 'Personal information' },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal, description: 'Theme & workspace' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Alerts & delivery' },
  { id: 'api', label: 'API & Backend', icon: Plug, description: 'Integration settings' },
]

function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage errors.
  }
}

export default function Settings() {
  const { theme, setTheme, addToast, resetDemoData } = useApp()
  const [activeTab, setActiveTab] = useState('profile')
  const [resetOpen, setResetOpen] = useState(false)
  const [profile, setProfile] = useState(() =>
    readLocal('netoptim_profile', {
      fullName: 'Omar Al-Harbi',
      email: 'omar@netoptim.demo',
      role: 'Network Administrator',
      organization: 'NETOPTIM Telecom',
      phone: '+966 55 014 2240',
      timezone: 'Asia/Riyadh (GMT+3)',
    }),
  )
  const [preferences, setPreferences] = useState(() =>
    readLocal('netoptim_preferences', {
      language: 'English',
      timezone: 'Asia/Riyadh (GMT+3)',
      dateFormat: 'MMM DD, YYYY',
      defaultPage: 'Dashboard',
      autoRefresh: true,
      compactMode: false,
    }),
  )
  const [notificationPrefs, setNotificationPrefs] = useState(() =>
    readLocal('netoptim_notifications', {
      optimizationComplete: true,
      constraintAlerts: true,
      weeklyDigest: false,
      deploymentApprovals: true,
      threshold: 85,
      email: true,
      inApp: true,
      sms: false,
    }),
  )
  const [apiConfig, setApiConfig] = useState(() => ({
    mode: isMockMode() ? 'mock' : 'live',
    baseUrl: getApiBaseUrl(),
    apiKey: '',
    timeout: '20',
    fallback: true,
  }))
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [apiError, setApiError] = useState('')

  const handleProfileSave = (event) => {
    event.preventDefault()
    if (!profile.fullName.trim() || !profile.email.includes('@')) {
      addToast({
        type: 'error',
        title: 'Profile incomplete',
        message: 'Enter a valid name and email address.',
      })
      return
    }
    saveLocal('netoptim_profile', profile)
    addToast({
      type: 'success',
      title: 'Profile saved',
      message: 'Your account information has been updated.',
    })
  }

  const handlePreferencesSave = () => {
    saveLocal('netoptim_preferences', preferences)
    addToast({
      type: 'success',
      title: 'Preferences saved',
      message: 'Workspace preferences have been updated.',
    })
  }

  const handleNotificationSave = () => {
    saveLocal('netoptim_notifications', notificationPrefs)
    addToast({
      type: 'success',
      title: 'Notification settings saved',
      message: 'Alert delivery preferences have been updated.',
    })
  }

  const handleApiSave = () => {
    if (!/^https?:\/\//.test(apiConfig.baseUrl)) {
      setApiError('Enter a valid URL beginning with http:// or https://.')
      return
    }
    setApiError('')
    try {
      localStorage.setItem('netoptim_api_mode', apiConfig.mode)
      localStorage.setItem('netoptim_api_base_url', apiConfig.baseUrl.replace(/\/$/, ''))
      localStorage.setItem('netoptim_api_timeout', apiConfig.timeout)
    } catch {
      // Ignore storage errors.
    }
    addToast({
      type: 'success',
      title: 'Integration settings saved',
      message:
        apiConfig.mode === 'live'
          ? 'Live API mode is selected. Requests will use the configured backend.'
          : 'Demo mode is active. Local mock data will be used.',
    })
  }

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)
    const result = await checkBackendConnection(apiConfig.baseUrl)
    setTestResult(result)
    setTesting(false)
    addToast({
      type: result.ok ? 'success' : 'error',
      title: result.ok ? 'Backend connected' : 'Connection failed',
      message: result.message,
    })
  }

  const updateNotification = (key, value) =>
    setNotificationPrefs((current) => ({ ...current, [key]: value }))
  const updatePreference = (key, value) =>
    setPreferences((current) => ({ ...current, [key]: value }))
  const updateApi = (key, value) => setApiConfig((current) => ({ ...current, [key]: value }))

  const themeOptions = [
    { id: 'light', label: 'Light', icon: Sun, description: 'Bright and focused' },
    { id: 'dark', label: 'Dark', icon: Moon, description: 'Low-light operations' },
    { id: 'system', label: 'System', icon: Monitor, description: 'Match your device' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, workspace preferences, notifications and backend integration."
        badge={<Badge tone="slate">Demo workspace</Badge>}
        actions={
          <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Preferences stored locally
          </span>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
        {/* Settings navigation */}
        <Card className="p-2 lg:sticky lg:top-[92px]">
          <div className="hidden items-center gap-3 border-b border-slate-100 p-3 lg:flex">
            <Avatar name={profile.fullName} size="lg" status />
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-bold text-slate-900">{profile.fullName}</p>
              <p className="truncate text-[9px] text-slate-400">{profile.role}</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto p-1 lg:mt-1 lg:flex-col lg:overflow-visible">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={classNames(
                    'flex min-w-max items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition lg:w-full',
                    activeTab === tab.id
                      ? 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold">{tab.label}</span>
                    <span className="hidden text-[8.5px] text-slate-400 lg:block">
                      {tab.description}
                    </span>
                  </span>
                  <ChevronRight
                    className={classNames(
                      'hidden h-3 w-3 text-slate-300 lg:block',
                      activeTab === tab.id && 'text-brand-400',
                    )}
                  />
                </button>
              )
            })}
          </nav>
          <div className="hidden border-t border-slate-100 p-3 lg:block">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2">
              <span className="flex items-center gap-1.5 text-[9px] font-medium text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                API status
              </span>
              <span className="text-[8.5px] font-bold text-amber-600">Demo</span>
            </div>
          </div>
        </Card>

        {/* Panels */}
        <div className="min-w-0">
          {activeTab === 'profile' && (
            <div className="space-y-5 animate-fade-in">
              <Card>
                <CardHeader
                  title="Profile information"
                  subtitle="This identity is displayed in the NETOPTIM workspace."
                  action={<Badge tone="blue">Administrator</Badge>}
                />
                <form onSubmit={handleProfileSave}>
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar name={profile.fullName} size="xl" status />
                        <div>
                          <p className="text-[12px] font-bold text-slate-900">{profile.fullName}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">{profile.role}</p>
                          <p className="mt-1.5 text-[8.5px] font-medium text-emerald-600">
                            ● Active demo session
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={RefreshCw}
                        type="button"
                        onClick={() =>
                          addToast({
                            type: 'info',
                            title: 'Avatar management',
                            message: 'Image upload will connect to the backend profile service.',
                          })
                        }
                      >
                        Change avatar
                      </Button>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Field label="Full name" required>
                        <Input
                          value={profile.fullName}
                          onChange={(event) =>
                            setProfile((current) => ({ ...current, fullName: event.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Email address" required>
                        <Input
                          type="email"
                          value={profile.email}
                          onChange={(event) =>
                            setProfile((current) => ({ ...current, email: event.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Role">
                        <Select
                          value={profile.role}
                          onChange={(event) =>
                            setProfile((current) => ({ ...current, role: event.target.value }))
                          }
                        >
                          {['Network Administrator', 'RF Engineer', 'Optimization Analyst', 'Viewer'].map(
                            (role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ),
                          )}
                        </Select>
                      </Field>
                      <Field label="Organisation">
                        <Input
                          value={profile.organization}
                          onChange={(event) =>
                            setProfile((current) => ({
                              ...current,
                              organization: event.target.value,
                            }))
                          }
                        />
                      </Field>
                      <Field label="Phone number">
                        <Input
                          value={profile.phone}
                          onChange={(event) =>
                            setProfile((current) => ({ ...current, phone: event.target.value }))
                          }
                        />
                      </Field>
                      <Field label="Timezone">
                        <Select
                          value={profile.timezone}
                          onChange={(event) =>
                            setProfile((current) => ({ ...current, timezone: event.target.value }))
                          }
                        >
                          {[
                            'Asia/Riyadh (GMT+3)',
                            'Europe/Paris (GMT+1)',
                            'Africa/Tunis (GMT+1)',
                            'UTC (GMT+0)',
                          ].map((timezone) => (
                            <option key={timezone} value={timezone}>
                              {timezone}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </div>
                  </div>
                  <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:px-6">
                    <Button type="submit" icon={Save}>
                      Save profile
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[12px] font-bold text-slate-800">Account security</p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                        Two-factor authentication and SSO will be managed by the backend identity
                        service.
                      </p>
                    </div>
                  </div>
                  <Badge tone="emerald" dot>
                    Protected
                  </Badge>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-5 animate-fade-in">
              <Card>
                <CardHeader
                  title="Appearance"
                  subtitle="Choose how NETOPTIM looks on this device."
                  action={<Badge tone="violet">Live preview</Badge>}
                />
                <div className="p-5">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {themeOptions.map((option) => {
                      const Icon = option.icon
                      const selected = theme === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setTheme(option.id)}
                          className={classNames(
                            'rounded-xl border p-4 text-left transition-all',
                            selected
                              ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-500/10'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={classNames(
                                'flex h-8 w-8 items-center justify-center rounded-lg',
                                selected
                                  ? 'bg-brand-100 text-brand-700'
                                  : 'bg-slate-100 text-slate-500',
                              )}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            {selected && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                          </div>
                          <p className="mt-3 text-[11.5px] font-bold text-slate-800">
                            {option.label}
                          </p>
                          <p className="mt-1 text-[9.5px] text-slate-500">{option.description}</p>
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[9px] text-slate-400">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    Theme is applied instantly and remembered in this browser.
                  </p>
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Workspace preferences"
                  subtitle="Default display and data refresh behaviour."
                />
                <div className="p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Interface language">
                      <Select
                        value={preferences.language}
                        onChange={(event) => updatePreference('language', event.target.value)}
                      >
                        {['English', 'Français', 'العربية'].map((language) => (
                          <option key={language}>{language}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Timezone">
                      <Select
                        value={preferences.timezone}
                        onChange={(event) => updatePreference('timezone', event.target.value)}
                      >
                        {[
                          'Asia/Riyadh (GMT+3)',
                          'Europe/Paris (GMT+1)',
                          'Africa/Tunis (GMT+1)',
                          'UTC (GMT+0)',
                        ].map((timezone) => (
                          <option key={timezone}>{timezone}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Date format">
                      <Select
                        value={preferences.dateFormat}
                        onChange={(event) => updatePreference('dateFormat', event.target.value)}
                      >
                        {['MMM DD, YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map((format) => (
                          <option key={format}>{format}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Default landing page">
                      <Select
                        value={preferences.defaultPage}
                        onChange={(event) => updatePreference('defaultPage', event.target.value)}
                      >
                        {['Dashboard', 'Network Areas', 'Optimization', 'Deployment Results'].map(
                          (page) => (
                            <option key={page}>{page}</option>
                          ),
                        )}
                      </Select>
                    </Field>
                  </div>

                  <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                    <Toggle
                      checked={preferences.autoRefresh}
                      onChange={(checked) => updatePreference('autoRefresh', checked)}
                      label="Auto-refresh operational data"
                      description="Refresh network status every 60 seconds when the backend is connected."
                    />
                    <Toggle
                      checked={preferences.compactMode}
                      onChange={(checked) => updatePreference('compactMode', checked)}
                      label="Compact table density"
                      description="Preference only in this demo; backend integration will apply it to data tables."
                    />
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5">
                    <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <p className="text-[9px] leading-relaxed text-blue-800/70">
                      Language and date formatting preferences are stored now and will be applied
                      across the interface when localization is connected.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
                  <Button icon={Save} onClick={handlePreferencesSave}>
                    Save preferences
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-5 animate-fade-in">
              <Card>
                <CardHeader
                  title="Alert events"
                  subtitle="Choose which network events should notify you."
                  action={<Badge tone="blue">{Object.values(notificationPrefs).filter((value) => value === true).length} active</Badge>}
                />
                <div className="space-y-4 p-5">
                  <Toggle
                    checked={notificationPrefs.optimizationComplete}
                    onChange={(checked) => updateNotification('optimizationComplete', checked)}
                    label="Optimization run completed"
                    description="Receive a notification when the MOA engine finishes a run."
                  />
                  <div className="border-t border-slate-100 pt-4">
                    <Toggle
                      checked={notificationPrefs.constraintAlerts}
                      onChange={(checked) => updateNotification('constraintAlerts', checked)}
                      label="Constraint threshold alerts"
                      description="Notify me when quality, energy or environmental thresholds are at risk."
                    />
                    {notificationPrefs.constraintAlerts && (
                      <div className="mt-3 flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3">
                        <label className="text-[10px] font-semibold text-slate-700">
                          Alert threshold
                        </label>
                        <div className="relative w-28">
                          <Input
                            type="number"
                            min="50"
                            max="100"
                            value={notificationPrefs.threshold}
                            onChange={(event) =>
                              updateNotification('threshold', Number(event.target.value))
                            }
                            className="h-8 pr-7 text-[11px]"
                          />
                          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-slate-400">
                            %
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400">
                          Trigger an alert when budget usage exceeds this level.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <Toggle
                      checked={notificationPrefs.deploymentApprovals}
                      onChange={(checked) => updateNotification('deploymentApprovals', checked)}
                      label="Deployment approvals"
                      description="Notify me when an optimized deployment plan is ready for engineering review."
                    />
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <Toggle
                      checked={notificationPrefs.weeklyDigest}
                      onChange={(checked) => updateNotification('weeklyDigest', checked)}
                      label="Weekly performance digest"
                      description="Receive a weekly summary of quality, energy and environmental performance."
                    />
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Delivery channels" subtitle="Where NETOPTIM should send notifications." />
                <div className="grid gap-4 p-5 sm:grid-cols-3">
                  {[
                    {
                      key: 'inApp',
                      label: 'In-app',
                      icon: MessageSquare,
                      description: 'Notification center',
                    },
                    { key: 'email', label: 'Email', icon: Mail, description: profile.email },
                    { key: 'sms', label: 'SMS', icon: Smartphone, description: profile.phone },
                  ].map((channel) => {
                    const Icon = channel.icon
                    return (
                      <div
                        key={channel.key}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div>
                            <p className="text-[10.5px] font-bold text-slate-800">{channel.label}</p>
                            <p className="mt-0.5 break-all text-[8.5px] text-slate-400">
                              {channel.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notificationPrefs[channel.key]}
                          onClick={() =>
                            updateNotification(channel.key, !notificationPrefs[channel.key])
                          }
                          className={classNames(
                            'relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
                            notificationPrefs[channel.key] ? 'bg-brand-600' : 'bg-slate-200',
                          )}
                        >
                          <span
                            className={classNames(
                              'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform',
                              notificationPrefs[channel.key]
                                ? 'translate-x-[19px]'
                                : 'translate-x-[3px]',
                            )}
                          />
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Bell}
                    onClick={() =>
                      addToast({
                        type: 'info',
                        title: 'Test notification',
                        message: 'This is how NETOPTIM alerts will appear in the workspace.',
                      })
                    }
                  >
                    Send test notification
                  </Button>
                  <Button icon={Save} onClick={handleNotificationSave}>
                    Save notifications
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-5 animate-fade-in">
              <Card>
                <CardHeader
                  title="Backend connection"
                  subtitle="Connect this frontend to the Python NETOPTIM API."
                  action={
                    <Badge tone={apiConfig.mode === 'live' ? 'blue' : 'amber'} dot>
                      {apiConfig.mode === 'live' ? 'Live API mode' : 'Demo mode'}
                    </Badge>
                  }
                />
                <div className="p-5">
                  <div
                    className={classNames(
                      'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
                      testResult?.ok
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : testResult
                          ? 'border-rose-200 bg-rose-50/60'
                          : 'border-amber-200 bg-amber-50/60',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={classNames(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          testResult?.ok
                            ? 'bg-emerald-100 text-emerald-600'
                            : testResult
                              ? 'bg-rose-100 text-rose-600'
                              : 'bg-amber-100 text-amber-600',
                        )}
                      >
                        {testResult?.ok ? (
                          <Wifi className="h-4 w-4" />
                        ) : testResult ? (
                          <WifiOff className="h-4 w-4" />
                        ) : (
                          <Server className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="text-[11.5px] font-bold text-slate-800">
                          {testResult?.ok
                            ? 'Backend connection established'
                            : testResult
                              ? 'Backend unreachable'
                              : 'Running in demo mode'}
                        </p>
                        <p className="mt-0.5 max-w-lg text-[9.5px] leading-relaxed text-slate-500">
                          {testResult?.message ||
                            'Local mock data is active. Configure the Python API URL below when the backend is available.'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={testing ? Loader2 : Plug}
                      loading={testing}
                      onClick={handleTestConnection}
                      className="shrink-0"
                    >
                      Test connection
                    </Button>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label="API mode" hint="Live mode attempts real HTTP requests through the service layer.">
                      <div className="flex rounded-xl bg-slate-100 p-1">
                        {[
                          { id: 'mock', label: 'Mock / Demo' },
                          { id: 'live', label: 'Live API' },
                        ].map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => updateApi('mode', mode.id)}
                            className={classNames(
                              'flex-1 rounded-lg px-3 py-2 text-[10.5px] font-semibold transition',
                              apiConfig.mode === mode.id
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700',
                            )}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Request timeout">
                      <Select
                        value={apiConfig.timeout}
                        onChange={(event) => updateApi('timeout', event.target.value)}
                      >
                        {['10', '20', '30', '60'].map((seconds) => (
                          <option key={seconds} value={seconds}>
                            {seconds} seconds
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label="API base URL"
                      error={apiError}
                      hint="Example: http://localhost:8000"
                      className="sm:col-span-2"
                    >
                      <div className="relative">
                        <Server className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <Input
                          value={apiConfig.baseUrl}
                          onChange={(event) => {
                            updateApi('baseUrl', event.target.value)
                            setApiError('')
                          }}
                          className="pl-9"
                          placeholder="http://localhost:8000"
                        />
                      </div>
                    </Field>
                    <Field
                      label="API key"
                      hint="Held in memory only for this demo session."
                      className="sm:col-span-2"
                    >
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <Input
                          type={showKey ? 'text' : 'password'}
                          value={apiConfig.apiKey}
                          onChange={(event) => updateApi('apiKey', event.target.value)}
                          className="pl-9 pr-10"
                          placeholder="Optional bearer token"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKey((value) => !value)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                          aria-label={showKey ? 'Hide API key' : 'Show API key'}
                        >
                          {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </Field>
                  </div>

                  <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                    <Toggle
                      checked={apiConfig.fallback}
                      onChange={(checked) => updateApi('fallback', checked)}
                      label="Fall back to demo data"
                      description="Keep the interface usable if the Python backend is offline."
                    />
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5">
                    <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <p className="text-[9px] leading-relaxed text-blue-800/70">
                      Changing API mode updates the service layer immediately. In Live mode, mock
                      fallback remains controlled by the deployment environment flag.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
                  <Button icon={Save} onClick={handleApiSave}>
                    Save API configuration
                  </Button>
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Expected API endpoints"
                  subtitle="Contract prepared for the Python optimization backend."
                  action={<Badge tone="slate">Read only</Badge>}
                />
                <div className="divide-y divide-slate-100">
                  {API_ENDPOINTS.map((endpoint) => (
                    <div
                      key={`${endpoint.method}-${endpoint.path}`}
                      className="flex items-center gap-3 px-5 py-2.5 transition hover:bg-slate-50/60"
                    >
                      <span
                        className={classNames(
                          'w-14 rounded-md px-1.5 py-0.5 text-center font-mono text-[8px] font-bold',
                          endpoint.method === 'GET'
                            ? 'bg-blue-50 text-blue-700'
                            : endpoint.method === 'POST'
                              ? 'bg-emerald-50 text-emerald-700'
                              : endpoint.method === 'PUT'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700',
                        )}
                      >
                        {endpoint.method}
                      </span>
                      <code className="min-w-0 flex-1 truncate text-[9.5px] text-slate-600">
                        {endpoint.path}
                      </code>
                      <span className="hidden text-[9px] text-slate-400 sm:block">
                        {endpoint.label}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="border-rose-200/70">
                <CardHeader
                  title="Demo data management"
                  subtitle="Reset the workspace to its original frontend dataset."
                  action={<AlertTriangle className="h-4 w-4 text-rose-400" />}
                />
                <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-lg text-[10px] leading-relaxed text-slate-500">
                    Restores the 12 original network areas, default optimization configuration and
                    clears any simulated results stored in this browser.
                  </p>
                  <Button variant="danger" icon={RotateCcw} onClick={() => setResetOpen(true)}>
                    Reset demo data
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData()
          setResetOpen(false)
        }}
        title="Reset the demo workspace?"
        description="All local area edits, configuration changes and simulated optimization results will be replaced with the original demo dataset."
        confirmLabel="Reset demo data"
      />
    </div>
  )
}
