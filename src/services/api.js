// ---------------------------------------------------------------------------
// API transport for the future NETOPTIM Python backend.
// UI components never call fetch directly — they use the service modules.
// ---------------------------------------------------------------------------

const ENV_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
const ENV_USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() !== 'false'
const ENABLE_MOCK_FALLBACK =
  String(import.meta.env.VITE_ENABLE_MOCK_FALLBACK ?? 'true').toLowerCase() !== 'false'

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getApiBaseUrl() {
  if (typeof window === 'undefined') return ENV_BASE_URL
  return localStorage.getItem('netoptim_api_base_url') || ENV_BASE_URL
}

export function isMockMode() {
  if (typeof window === 'undefined') return ENV_USE_MOCK
  const override = localStorage.getItem('netoptim_api_mode')
  if (override === 'live') return false
  if (override === 'mock') return true
  return ENV_USE_MOCK
}

export function canFallbackToMock() {
  return ENABLE_MOCK_FALLBACK
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }
  const text = await response.text()
  return text ? { message: text } : null
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, signal, timeout = 20000 } = options
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), timeout)

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    const payload = await parseResponse(response)
    if (!response.ok) {
      const message =
        payload?.detail || payload?.message || `Request failed with status ${response.status}.`
      throw new ApiError(message, response.status, payload)
    }
    return payload
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('The backend did not respond before the request timeout.', 408)
    }
    if (error instanceof ApiError) throw error
    throw new ApiError(error.message || 'Unable to reach the backend API.', 0)
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export async function checkBackendConnection(customUrl) {
  const baseUrl = (customUrl || getApiBaseUrl()).replace(/\/$/, '')
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    return {
      ok: response.ok,
      status: response.status,
      message: response.ok
        ? 'Backend connection established.'
        : `Backend responded with HTTP ${response.status}.`,
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      message:
        error.name === 'AbortError'
          ? 'Connection timed out after 5 seconds.'
          : 'NETOPTIM API is unreachable. Demo mode remains available.',
    }
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export const API_ENDPOINTS = [
  { method: 'GET', path: '/api/areas', label: 'List network areas' },
  { method: 'POST', path: '/api/areas', label: 'Create network area' },
  { method: 'PUT', path: '/api/areas/:id', label: 'Update network area' },
  { method: 'DELETE', path: '/api/areas/:id', label: 'Delete network area' },
  { method: 'POST', path: '/api/optimization/configure', label: 'Save optimization configuration' },
  { method: 'POST', path: '/api/optimization/run', label: 'Run MOA optimization' },
  { method: 'GET', path: '/api/optimization/status', label: 'Read optimization status' },
  { method: 'GET', path: '/api/optimization/results', label: 'Read optimization results' },
  { method: 'GET', path: '/api/optimization/history', label: 'Read optimization history' },
]

export const apiRuntime = {
  get baseUrl() {
    return getApiBaseUrl()
  },
  get mockMode() {
    return isMockMode()
  },
  get fallbackEnabled() {
    return ENABLE_MOCK_FALLBACK
  },
}
