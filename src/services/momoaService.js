import { apiRequest } from './api'

/**
 * Live transport for the pulled Python MOMOA backend (backend/server.py).
 * These calls are always attempted against the live API: the Command Center
 * must show real optimizer output when the backend is running, and falls back
 * to an explicit demo state only when the request fails.
 */

const HEALTH_TIMEOUT = 3500
const QUERY_TIMEOUT = 8000
const RUN_TIMEOUT = 90000

export async function checkMoaBackend() {
  try {
    const health = await apiRequest('/api/health', { timeout: HEALTH_TIMEOUT })
    return {
      ok: true,
      service: health?.service || 'MOMOA backend',
      version: health?.version || null,
      datasets: health?.datasets || [],
    }
  } catch (error) {
    return {
      ok: false,
      message: error?.message || 'The MOMOA backend is unreachable.',
    }
  }
}

export async function fetchMoaDatasets() {
  try {
    const payload = await apiRequest('/api/datasets', { timeout: QUERY_TIMEOUT })
    return Array.isArray(payload?.datasets) ? payload.datasets : []
  } catch {
    return []
  }
}

export async function runMomoa({
  dataset,
  population,
  iterations,
  archiveSize,
  seed,
}) {
  return apiRequest('/api/optimization/run', {
    method: 'POST',
    timeout: RUN_TIMEOUT,
    body: {
      dataset,
      population,
      iterations,
      archiveSize,
      seed,
    },
  })
}

export async function fetchLatestMomoaRun() {
  try {
    return await apiRequest('/api/optimization/results?runId=latest', {
      timeout: QUERY_TIMEOUT,
    })
  } catch {
    return null
  }
}

export async function compareMomoaWithExact({
  dataset,
  population,
  iterations,
  archiveSize,
  seed,
  gridSteps = 8,
}) {
  return apiRequest('/api/optimization/compare', {
    method: 'POST',
    timeout: RUN_TIMEOUT,
    body: { dataset, population, iterations, archiveSize, seed, gridSteps },
  })
}
