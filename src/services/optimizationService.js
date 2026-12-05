import { apiRequest, canFallbackToMock, isMockMode } from './api'
import {
  createDemoConvergence,
  defaultOptimizationConfig,
  generateDemoResults,
  mockAreas,
  mockOptimizationResults,
  optimizationHistory,
} from '../data/mockData'

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * POST /api/optimization/configure
 * Expected response: { success: true, config }
 */
export async function saveOptimizationConfig(config) {
  if (isMockMode()) {
    await wait(380)
    return { success: true, config }
  }
  const response = await apiRequest('/api/optimization/configure', {
    method: 'POST',
    body: config,
  })
  return response || { success: true, config }
}

/**
 * POST /api/optimization/run
 * Expected response: { runId, status: 'running', maxIterations }
 * The backend remains the source of truth for the real MOA execution.
 */
export async function runOptimization(config) {
  if (isMockMode()) {
    await wait(500)
    return {
      runId: `SIM-${Date.now().toString().slice(-6)}`,
      status: 'running',
      maxIterations: config?.maxIterations || defaultOptimizationConfig.maxIterations,
      simulated: true,
    }
  }
  try {
    return await apiRequest('/api/optimization/run', {
      method: 'POST',
      body: config,
    })
  } catch (error) {
    if (canFallbackToMock()) {
      return {
        runId: `SIM-${Date.now().toString().slice(-6)}`,
        status: 'running',
        maxIterations: config?.maxIterations || defaultOptimizationConfig.maxIterations,
        simulated: true,
      }
    }
    throw error
  }
}

/**
 * GET /api/optimization/status?runId=...
 * Expected response: { runId, status, currentIteration, bestFitness, ... }
 */
export async function getOptimizationStatus(runId) {
  if (isMockMode()) {
    await wait(260)
    return {
      runId,
      status: 'running',
      currentIteration: 0,
      maxIterations: defaultOptimizationConfig.maxIterations,
      bestFitness: 81.4,
      populationSize: defaultOptimizationConfig.populationSize,
      convergence: createDemoConvergence(),
      simulated: true,
    }
  }
  return apiRequest(`/api/optimization/status?runId=${encodeURIComponent(runId)}`)
}

/**
 * GET /api/optimization/results?runId=...
 * Expected response: OptimizationResult (same shape as generateDemoResults output)
 */
export async function getOptimizationResults(runId) {
  if (isMockMode()) {
    await wait(500)
    return { ...mockOptimizationResults, runId: runId || mockOptimizationResults.runId }
  }
  const response = await apiRequest(
    `/api/optimization/results?runId=${encodeURIComponent(runId || 'latest')}`,
  )
  return response
}

/**
 * GET /api/optimization/history
 */
export async function getOptimizationHistory() {
  if (isMockMode()) {
    await wait(420)
    return structuredClone(optimizationHistory)
  }
  const response = await apiRequest('/api/optimization/history')
  return response?.runs || response?.history || response?.data || []
}

export async function generateLocalPreview(areas = mockAreas, config = defaultOptimizationConfig) {
  await wait(240)
  return generateDemoResults(areas, config)
}
