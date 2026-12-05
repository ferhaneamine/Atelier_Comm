import { apiRequest, canFallbackToMock, isMockMode } from './api'
import { mockAreas } from '../data/mockData'

const wait = (ms = 480) => new Promise((resolve) => setTimeout(resolve, ms))

function normalizeAreas(response) {
  if (Array.isArray(response)) return response
  return response?.areas || response?.data || []
}

function normalizeArea(response) {
  return response?.area || response?.data || response
}

/**
 * GET /api/areas
 * Expected response: Area[] or { areas: Area[] }
 */
export async function getAreas() {
  if (isMockMode()) {
    await wait(720)
    return structuredClone(mockAreas)
  }
  try {
    const response = await apiRequest('/api/areas')
    return normalizeAreas(response)
  } catch (error) {
    if (canFallbackToMock()) {
      await wait(300)
      return structuredClone(mockAreas)
    }
    throw error
  }
}

/**
 * POST /api/areas
 * Expected response: Area
 */
export async function createArea(payload) {
  if (isMockMode()) {
    await wait(620)
    return { ...payload }
  }
  const response = await apiRequest('/api/areas', { method: 'POST', body: payload })
  return normalizeArea(response)
}

/**
 * PUT /api/areas/:id
 * Expected response: Area
 */
export async function updateArea(id, payload) {
  if (isMockMode()) {
    await wait(620)
    return { ...payload, id }
  }
  const response = await apiRequest(`/api/areas/${id}`, { method: 'PUT', body: payload })
  return normalizeArea(response)
}

/**
 * DELETE /api/areas/:id
 * Expected response: { success: true } or 204
 */
export async function deleteArea(id) {
  if (isMockMode()) {
    await wait(520)
    return { success: true, id }
  }
  const response = await apiRequest(`/api/areas/${id}`, { method: 'DELETE' })
  return response || { success: true, id }
}
