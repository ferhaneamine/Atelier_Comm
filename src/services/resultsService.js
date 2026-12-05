import { apiRequest, canFallbackToMock, isMockMode } from './api'
import { generateDemoResults, mockAreas } from '../data/mockData'

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * GET /api/optimization/results?runId=latest
 * Normalizes the response to the shape consumed by the Results page.
 */
export async function getDeploymentResults(areas = mockAreas, config) {
  if (isMockMode()) {
    await wait(520)
    return generateDemoResults(areas, config)
  }
  try {
    return await apiRequest('/api/optimization/results?runId=latest')
  } catch (error) {
    if (canFallbackToMock()) return generateDemoResults(areas, config)
    throw error
  }
}

export function buildLocalPreview(areas = mockAreas, config) {
  return generateDemoResults(areas, config)
}
