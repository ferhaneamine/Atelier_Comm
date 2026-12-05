import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  createArea as createAreaRequest,
  deleteArea as deleteAreaRequest,
  getAreas,
  updateArea as updateAreaRequest,
} from '../services/networkService'
import { saveOptimizationConfig } from '../services/optimizationService'
import { generateDemoResults, mockAreas, defaultOptimizationConfig } from '../data/mockData'
import { clamp } from '../utils/formatters'

const AppContext = createContext(null)

const STORAGE = {
  areas: 'netoptim_areas_v1',
  config: 'netoptim_config_v1',
  theme: 'netoptim_theme',
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function getInitialTheme() {
  try {
    return localStorage.getItem(STORAGE.theme) || 'light'
  } catch {
    return 'light'
  }
}

function getNextAreaId(areas) {
  const highest = areas.reduce((max, area) => {
    const parsed = Number(String(area.id).replace(/\D/g, ''))
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max
  }, 0)
  return `AREA-${String(highest + 1).padStart(3, '0')}`
}

function currentAvgQuality(areas) {
  if (!areas?.length) return 81.4
  return Math.round((areas.reduce((sum, area) => sum + Number(area.quality || 0), 0) / areas.length) * 10) / 10
}

export function AppProvider({ children }) {
  const [areas, setAreas] = useState(null)
  const [areasLoading, setAreasLoading] = useState(true)
  const [areasError, setAreasError] = useState(null)
  const [areaMutationLoading, setAreaMutationLoading] = useState(false)
  const [toasts, setToasts] = useState([])
  const [config, setConfig] = useState(() =>
    readStorage(STORAGE.config, defaultOptimizationConfig),
  )
  const [theme, setThemeState] = useState(getInitialTheme)
  const [optimizationResults, setOptimizationResults] = useState(null)
  const completedRef = useRef(null)
  const toastTimers = useRef(new Map())

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = toastTimers.current.get(id)
    if (timer) window.clearTimeout(timer)
    toastTimers.current.delete(id)
  }, [])

  const addToast = useCallback(
    (toast) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const entry = {
        id,
        type: 'success',
        duration: 4200,
        ...toast,
      }
      setToasts((current) => [...current.slice(-3), entry])
      if (entry.duration > 0) {
        const timer = window.setTimeout(() => {
          setToasts((current) => current.filter((item) => item.id !== id))
          toastTimers.current.delete(id)
        }, entry.duration)
        toastTimers.current.set(id, timer)
      }
    },
    [],
  )

  useEffect(() => {
    return () => {
      toastTimers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const loadAreas = useCallback(async () => {
    setAreasLoading(true)
    setAreasError(null)
    try {
      const remote = await getAreas()
      const stored = readStorage(STORAGE.areas, null)
      setAreas(Array.isArray(stored) && stored.length ? stored : remote)
    } catch (error) {
      setAreasError(error.message || 'Unable to load network areas.')
    } finally {
      setAreasLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAreas()
  }, [loadAreas])

  useEffect(() => {
    if (!areas) return
    try {
      localStorage.setItem(STORAGE.areas, JSON.stringify(areas))
    } catch {
      // Storage can be unavailable in private contexts — the app still works.
    }
  }, [areas])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE.config, JSON.stringify(config))
    } catch {
      // Ignore storage errors.
    }
  }, [config])

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches)
      root.classList.toggle('dark', dark)
      root.style.colorScheme = dark ? 'dark' : 'light'
    }
    apply()
    try {
      localStorage.setItem(STORAGE.theme, theme)
    } catch {
      // Ignore storage errors.
    }
    if (theme === 'system') {
      media.addEventListener('change', apply)
      return () => media.removeEventListener('change', apply)
    }
    return undefined
  }, [theme])

  const addArea = useCallback(
    async (payload) => {
      setAreaMutationLoading(true)
      try {
        const id = getNextAreaId(areas || [])
        const created = await createAreaRequest({ ...payload, id })
        setAreas((current) => [created, ...(current || [])])
        addToast({
          type: 'success',
          title: 'Area created',
          message: `${created.name} has been added to the network.`,
        })
        return created
      } catch (error) {
        addToast({
          type: 'error',
          title: 'Could not add area',
          message: error.message || 'Please try again.',
        })
        throw error
      } finally {
        setAreaMutationLoading(false)
      }
    },
    [addToast, areas],
  )

  const editArea = useCallback(
    async (id, payload) => {
      setAreaMutationLoading(true)
      try {
        const updated = await updateAreaRequest(id, { ...payload, id })
        setAreas((current) =>
          (current || []).map((area) => (area.id === id ? { ...area, ...updated } : area)),
        )
        addToast({
          type: 'success',
          title: 'Area updated',
          message: `${payload.name} was updated successfully.`,
        })
        return updated
      } catch (error) {
        addToast({
          type: 'error',
          title: 'Could not update area',
          message: error.message || 'Please try again.',
        })
        throw error
      } finally {
        setAreaMutationLoading(false)
      }
    },
    [addToast],
  )

  const removeArea = useCallback(
    async (id) => {
      setAreaMutationLoading(true)
      try {
        await deleteAreaRequest(id)
        const removed = (areas || []).find((area) => area.id === id)
        setAreas((current) => (current || []).filter((area) => area.id !== id))
        addToast({
          type: 'success',
          title: 'Area removed',
          message: `${removed?.name || 'Network area'} was removed.`,
        })
      } catch (error) {
        addToast({
          type: 'error',
          title: 'Could not remove area',
          message: error.message || 'Please try again.',
        })
        throw error
      } finally {
        setAreaMutationLoading(false)
      }
    },
    [addToast, areas],
  )

  const saveConfig = useCallback(
    async (nextConfig) => {
      const normalized = { ...nextConfig }
      setConfig(normalized)
      try {
        await saveOptimizationConfig(normalized)
      } catch {
        addToast({
          type: 'warning',
          title: 'Saved locally',
          message: 'The backend is unavailable. Your configuration is stored in this browser.',
        })
      }
    },
    [addToast],
  )

  const resetConfig = useCallback(() => {
    setConfig(defaultOptimizationConfig)
  }, [])

  const [optimization, setOptimization] = useState({
    status: 'idle',
    runId: null,
    currentIteration: 0,
    maxIterations: defaultOptimizationConfig.maxIterations,
    bestFitness: 81.4,
    startFitness: 81.4,
    targetBest: 94.6,
    populationSize: defaultOptimizationConfig.populationSize,
    convergence: [],
    elapsedSeconds: 0,
    startedAt: null,
    completedAt: null,
    simulated: true,
    config: defaultOptimizationConfig,
  })

  const startOptimization = useCallback(
    (overrideConfig) => {
      const activeConfig = { ...config, ...(overrideConfig || {}) }
      const startFit = currentAvgQuality(areas)
      const target = clamp(
        Number(activeConfig.minNetworkQuality) + 16.5,
        Math.max(startFit + 4, 88),
        98,
      )
      setOptimization((previous) => {
        if (previous.status === 'running') return previous
        if (previous.status === 'paused' && !overrideConfig) {
          return { ...previous, status: 'running' }
        }
        const maxIterations = Math.round(Number(activeConfig.maxIterations) || 180)
        return {
          status: 'running',
          runId: `SIM-${new Date().getFullYear()}-${String(
            Math.floor(Math.random() * 900 + 100),
          )}`,
          currentIteration: 0,
          maxIterations,
          bestFitness: startFit,
          startFitness: startFit,
          targetBest: target,
          populationSize: Number(activeConfig.populationSize) || 30,
          convergence: [
            {
              iteration: 0,
              best: startFit,
              average: Math.max(0, startFit - 2.4),
            },
          ],
          elapsedSeconds: 0,
          startedAt: Date.now(),
          completedAt: null,
          simulated: true,
          config: { ...activeConfig },
        }
      })
      completedRef.current = null
      addToast({
        type: 'info',
        title: 'Optimization started',
        message: 'Running the local MOA simulation. This is demo data, not a backend result.',
      })
    },
    [addToast, areas, config],
  )

  const pauseOptimization = useCallback(() => {
    setOptimization((previous) =>
      previous.status === 'running' ? { ...previous, status: 'paused' } : previous,
    )
    addToast({
      type: 'warning',
      title: 'Simulation paused',
      message: 'Resume whenever you are ready.',
      duration: 2600,
    })
  }, [addToast])

  const resetOptimization = useCallback(() => {
    setOptimization({
      status: 'idle',
      runId: null,
      currentIteration: 0,
      maxIterations: Number(config.maxIterations) || 180,
      bestFitness: currentAvgQuality(areas),
      startFitness: currentAvgQuality(areas),
      targetBest: 94.6,
      populationSize: Number(config.populationSize) || 30,
      convergence: [],
      elapsedSeconds: 0,
      startedAt: null,
      completedAt: null,
      simulated: true,
      config: { ...config },
    })
    completedRef.current = null
    addToast({
      type: 'info',
      title: 'Simulation reset',
      message: 'The execution state has been cleared.',
      duration: 2600,
    })
  }, [addToast, areas, config])

  useEffect(() => {
    if (optimization.status !== 'running') return undefined
    const interval = window.setInterval(() => {
      setOptimization((previous) => {
        if (previous.status !== 'running') return previous
        const step = Math.max(1, Math.ceil(previous.maxIterations / 90))
        const nextIteration = Math.min(
          previous.maxIterations,
          previous.currentIteration + step,
        )
        const progress = nextIteration / previous.maxIterations
        const best =
          previous.targetBest -
          (previous.targetBest - previous.startFitness) * Math.exp(-4.2 * progress)
        const average =
          best - 9.5 * Math.exp(-2.8 * progress) - 1.7 + Math.sin(nextIteration * 0.4) * 0.18
        const point = {
          iteration: nextIteration,
          best: Math.round(best * 10) / 10,
          average: Math.round(Math.max(previous.startFitness - 3, average) * 10) / 10,
        }
        const isComplete = nextIteration >= previous.maxIterations
        return {
          ...previous,
          status: isComplete ? 'completed' : 'running',
          currentIteration: nextIteration,
          bestFitness: point.best,
          convergence: [...previous.convergence, point],
          elapsedSeconds: Math.round((previous.elapsedSeconds + 0.18) * 10) / 10,
          completedAt: isComplete ? new Date().toISOString() : null,
        }
      })
    }, 180)
    return () => window.clearInterval(interval)
  }, [optimization.status])

  useEffect(() => {
    if (optimization.status !== 'completed') return
    if (completedRef.current === optimization.runId) return
    completedRef.current = optimization.runId
    const completedConfig = optimization.config || config
    const preview = generateDemoResults(areas || mockAreas, completedConfig)
    setOptimizationResults({
      ...preview,
      runId: optimization.runId || preview.runId,
      generatedAt: new Date().toISOString(),
    })
    addToast({
      type: 'success',
      title: 'Optimization complete',
      message: `Best fitness reached ${optimization.bestFitness}. Demo deployment plan is ready.`,
      duration: 6000,
    })
  }, [addToast, areas, config, optimization.status, optimization.runId, optimization.bestFitness, optimization.config])

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE.areas)
      localStorage.removeItem(STORAGE.config)
    } catch {
      // Ignore storage errors.
    }
    setAreas(structuredClone(mockAreas))
    setConfig(defaultOptimizationConfig)
    setOptimizationResults(null)
    setOptimization((current) => ({
      ...current,
      status: 'idle',
      runId: null,
      currentIteration: 0,
      convergence: [],
      bestFitness: currentAvgQuality(mockAreas),
      startFitness: currentAvgQuality(mockAreas),
    }))
    addToast({
      type: 'success',
      title: 'Demo data restored',
      message: 'Network areas and configuration were reset to their original values.',
    })
  }, [addToast])

  const value = useMemo(
    () => ({
      areas,
      areasLoading,
      areasError,
      areaMutationLoading,
      loadAreas,
      addArea,
      editArea,
      removeArea,
      config,
      saveConfig,
      resetConfig,
      theme,
      setTheme: setThemeState,
      optimization,
      startOptimization,
      pauseOptimization,
      resetOptimization,
      optimizationResults,
      resetDemoData,
      toasts,
      addToast,
      removeToast,
    }),
    [
      areas,
      areasLoading,
      areasError,
      areaMutationLoading,
      loadAreas,
      addArea,
      editArea,
      removeArea,
      config,
      saveConfig,
      resetConfig,
      theme,
      optimization,
      startOptimization,
      pauseOptimization,
      resetOptimization,
      optimizationResults,
      resetDemoData,
      toasts,
      addToast,
      removeToast,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider.')
  return context
}
