// ---------------------------------------------------------------------------
// NETOPTIM demo dataset
// This file is intentionally the only place with hard-coded domain data.
// Replace the service layer (src/services/*) to use the Python backend.
// ---------------------------------------------------------------------------

export const defaultOptimizationConfig = {
  areaCount: 12,
  scope: 'All areas',
  resourceBudget: 560,
  initial4G: 5,
  maxEnvironmentalImpact: 420,
  maxEnergyConsumption: 500,
  minNetworkQuality: 78,
  minAreaQuality: 65,
  qualityThreshold: 78,
  populationSize: 30,
  maxIterations: 180,
  mutationRate: 0.15,
  crossoverRate: 0.8,
  constraintMode: 'Strict',
  earlyStopping: true,
}

export const mockAreas = [
  {
    id: 'AREA-001',
    name: 'Al Olaya',
    city: 'Riyadh',
    region: 'Central',
    population: 218000,
    users: 186000,
    trafficDemand: 92,
    technology: '5G',
    quality: 94,
    energy: 54,
    environmentalImpact: 38,
    status: 'Optimal',
    uptime: 99.98,
    coordinates: '24.7116° N, 46.6742° E',
  },
  {
    id: 'AREA-002',
    name: 'Jeddah Corniche',
    city: 'Jeddah',
    region: 'Western',
    population: 164000,
    users: 139000,
    trafficDemand: 78,
    technology: '5G',
    quality: 88,
    energy: 46,
    environmentalImpact: 33,
    status: 'Optimal',
    uptime: 99.94,
    coordinates: '21.5810° N, 39.1032° E',
  },
  {
    id: 'AREA-003',
    name: 'Dammam Industrial',
    city: 'Dammam',
    region: 'Eastern',
    population: 126000,
    users: 102000,
    trafficDemand: 71,
    technology: '4G',
    quality: 74,
    energy: 28,
    environmentalImpact: 22,
    status: 'Monitoring',
    uptime: 99.62,
    coordinates: '26.4207° N, 50.0888° E',
  },
  {
    id: 'AREA-004',
    name: 'Makkah Central',
    city: 'Makkah',
    region: 'Western',
    population: 242000,
    users: 209000,
    trafficDemand: 96,
    technology: '5G',
    quality: 86,
    energy: 59,
    environmentalImpact: 41,
    status: 'Optimal',
    uptime: 99.91,
    coordinates: '21.3891° N, 39.8579° E',
  },
  {
    id: 'AREA-005',
    name: 'Madinah North',
    city: 'Madinah',
    region: 'Western',
    population: 118000,
    users: 93000,
    trafficDemand: 58,
    technology: '4G',
    quality: 81,
    energy: 24,
    environmentalImpact: 18,
    status: 'Optimal',
    uptime: 99.84,
    coordinates: '24.5247° N, 39.5692° E',
  },
  {
    id: 'AREA-006',
    name: 'Abha Highlands',
    city: 'Abha',
    region: 'Southern',
    population: 86000,
    users: 68000,
    trafficDemand: 41,
    technology: '4G',
    quality: 69,
    energy: 18,
    environmentalImpact: 12,
    status: 'Underperforming',
    uptime: 98.72,
    coordinates: '18.2164° N, 42.5053° E',
  },
  {
    id: 'AREA-007',
    name: 'Tabuk Gateway',
    city: 'Tabuk',
    region: 'Northern',
    population: 94000,
    users: 73000,
    trafficDemand: 46,
    technology: '5G',
    quality: 78,
    energy: 32,
    environmentalImpact: 25,
    status: 'Monitoring',
    uptime: 99.21,
    coordinates: '28.3835° N, 36.5662° E',
  },
  {
    id: 'AREA-008',
    name: 'Khobar Business',
    city: 'Khobar',
    region: 'Eastern',
    population: 132000,
    users: 116000,
    trafficDemand: 84,
    technology: '5G',
    quality: 92,
    energy: 41,
    environmentalImpact: 31,
    status: 'Optimal',
    uptime: 99.96,
    coordinates: '26.2794° N, 50.2083° E',
  },
  {
    id: 'AREA-009',
    name: 'Buraidah Central',
    city: 'Buraidah',
    region: 'Central',
    population: 104000,
    users: 82000,
    trafficDemand: 52,
    technology: '5G',
    quality: 77,
    energy: 23,
    environmentalImpact: 17,
    status: 'Monitoring',
    uptime: 99.35,
    coordinates: '26.3260° N, 43.9750° E',
  },
  {
    id: 'AREA-010',
    name: 'Taif Resort',
    city: 'Taif',
    region: 'Western',
    population: 72000,
    users: 59000,
    trafficDemand: 37,
    technology: '4G',
    quality: 83,
    energy: 16,
    environmentalImpact: 11,
    status: 'Optimal',
    uptime: 99.76,
    coordinates: '21.2703° N, 40.4158° E',
  },
  {
    id: 'AREA-011',
    name: 'Riyadh North',
    city: 'Riyadh',
    region: 'Central',
    population: 198000,
    users: 168000,
    trafficDemand: 89,
    technology: '5G',
    quality: 91,
    energy: 51,
    environmentalImpact: 36,
    status: 'Optimal',
    uptime: 99.93,
    coordinates: '24.8252° N, 46.6416° E',
  },
  {
    id: 'AREA-012',
    name: 'Jizan Port',
    city: 'Jizan',
    region: 'Southern',
    population: 67000,
    users: 48000,
    trafficDemand: 39,
    technology: '4G',
    quality: 64,
    energy: 21,
    environmentalImpact: 19,
    status: 'Underperforming',
    uptime: 97.86,
    coordinates: '16.8892° N, 42.5511° E',
  },
]

export const kpiSparklines = {
  areas: [5, 6, 7, 7, 8, 9, 10, 10, 11, 11, 12, 12],
  fourG: [9, 9, 8, 8, 8, 7, 7, 6, 6, 6, 5, 5],
  fiveG: [2, 3, 4, 4, 5, 6, 6, 7, 7, 7, 7, 7],
  quality: [71, 73, 74, 75, 76, 77, 77, 79, 80, 80, 81, 81.4],
  energy: [462, 455, 450, 438, 432, 428, 425, 421, 418, 417, 414, 413],
  budget: [88, 86, 85, 83, 81, 80, 78, 76, 75, 74, 73, 72],
}

export const qualityTrend = [
  { label: 'Jan', fourG: 68, fiveG: 80, target: 78 },
  { label: 'Feb', fourG: 70, fiveG: 82, target: 78 },
  { label: 'Mar', fourG: 71, fiveG: 83, target: 78 },
  { label: 'Apr', fourG: 72, fiveG: 85, target: 78 },
  { label: 'May', fourG: 74, fiveG: 86, target: 78 },
  { label: 'Jun', fourG: 74, fiveG: 88, target: 78 },
  { label: 'Jul', fourG: 75, fiveG: 89, target: 78 },
  { label: 'Aug', fourG: 77, fiveG: 90, target: 78 },
  { label: 'Sep', fourG: 78, fiveG: 91, target: 78 },
  { label: 'Oct', fourG: 79, fiveG: 92, target: 78 },
  { label: 'Nov', fourG: 80, fiveG: 93, target: 78 },
  { label: 'Dec', fourG: 81, fiveG: 94, target: 78 },
]

export const environmentalTrend = [
  { month: 'Jul', impact: 281, budget: 420 },
  { month: 'Aug', impact: 288, budget: 420 },
  { month: 'Sep', impact: 284, budget: 420 },
  { month: 'Oct', impact: 291, budget: 420 },
  { month: 'Nov', impact: 298, budget: 420 },
  { month: 'Dec', impact: 303, budget: 420 },
]

export const deploymentTrend = [
  { month: 'Jul', fourG: 9, fiveG: 3 },
  { month: 'Aug', fourG: 9, fiveG: 3 },
  { month: 'Sep', fourG: 8, fiveG: 4 },
  { month: 'Oct', fourG: 7, fiveG: 5 },
  { month: 'Nov', fourG: 6, fiveG: 6 },
  { month: 'Dec', fourG: 5, fiveG: 7 },
]

export const recentActivity = [
  {
    id: 1,
    type: 'optimization',
    title: 'Optimization run completed',
    detail: 'Run OPT-024 improved network fitness to 94.6.',
    time: '12 min ago',
    tone: 'violet',
  },
  {
    id: 2,
    type: 'alert',
    title: 'Quality threshold alert',
    detail: 'Jizan Port fell below the 65-point quality floor.',
    time: '48 min ago',
    tone: 'amber',
  },
  {
    id: 3,
    type: 'deployment',
    title: '5G capacity expanded',
    detail: 'Al Olaya has been upgraded to the optimized 5G profile.',
    time: '2 hrs ago',
    tone: 'blue',
  },
  {
    id: 4,
    type: 'environment',
    title: 'Environmental budget healthy',
    detail: 'Current impact is 27.9% below the permitted budget.',
    time: '5 hrs ago',
    tone: 'emerald',
  },
  {
    id: 5,
    type: 'area',
    title: 'New area added',
    detail: 'Buraidah Central was added to the Central region.',
    time: 'Yesterday',
    tone: 'slate',
  },
]

export const optimizationHistory = [
  {
    id: 'OPT-024',
    date: 'Dec 03, 2026',
    time: '14:22',
    areas: 12,
    iterations: 180,
    fitness: 94.6,
    qualityGain: 13.1,
    energySaving: 9.8,
    status: 'Completed',
    duration: '2m 41s',
  },
  {
    id: 'OPT-023',
    date: 'Nov 28, 2026',
    time: '09:15',
    areas: 12,
    iterations: 180,
    fitness: 93.8,
    qualityGain: 11.7,
    energySaving: 8.4,
    status: 'Completed',
    duration: '2m 38s',
  },
  {
    id: 'OPT-022',
    date: 'Nov 21, 2026',
    time: '16:40',
    areas: 12,
    iterations: 150,
    fitness: 91.2,
    qualityGain: 9.5,
    energySaving: 7.1,
    status: 'Completed',
    duration: '2m 12s',
  },
  {
    id: 'OPT-021',
    date: 'Nov 14, 2026',
    time: '11:05',
    areas: 11,
    iterations: 150,
    fitness: 89.7,
    qualityGain: 8.2,
    energySaving: 6.9,
    status: 'Completed',
    duration: '2m 06s',
  },
  {
    id: 'OPT-020',
    date: 'Nov 07, 2026',
    time: '10:30',
    areas: 11,
    iterations: 120,
    fitness: 87.4,
    qualityGain: 6.4,
    energySaving: 5.2,
    status: 'Completed',
    duration: '1m 47s',
  },
]

export const notifications = [
  {
    id: 'n1',
    title: 'Jizan Port needs attention',
    detail: 'Network quality is 1 point below the configured floor.',
    time: '18 min ago',
    unread: true,
    tone: 'amber',
  },
  {
    id: 'n2',
    title: 'Optimization OPT-024 completed',
    detail: 'A new deployment plan is ready for review.',
    time: '1 hr ago',
    unread: true,
    tone: 'violet',
  },
  {
    id: 'n3',
    title: 'Monthly report generated',
    detail: 'November network performance is available.',
    time: 'Yesterday',
    unread: false,
    tone: 'blue',
  },
]

export const analyticsQualityTrend = [
  { label: 'W1', fourG: 72, fiveG: 84, target: 78, capacity: 72 },
  { label: 'W2', fourG: 73, fiveG: 85, target: 78, capacity: 74 },
  { label: 'W3', fourG: 72, fiveG: 86, target: 78, capacity: 76 },
  { label: 'W4', fourG: 75, fiveG: 88, target: 78, capacity: 78 },
  { label: 'W5', fourG: 76, fiveG: 89, target: 78, capacity: 80 },
  { label: 'W6', fourG: 77, fiveG: 90, target: 78, capacity: 83 },
  { label: 'W7', fourG: 78, fiveG: 91, target: 78, capacity: 85 },
  { label: 'W8', fourG: 80, fiveG: 92, target: 78, capacity: 88 },
  { label: 'W9', fourG: 79, fiveG: 93, target: 78, capacity: 89 },
  { label: 'W10', fourG: 81, fiveG: 93, target: 78, capacity: 91 },
  { label: 'W11', fourG: 80, fiveG: 94, target: 78, capacity: 92 },
  { label: 'W12', fourG: 81, fiveG: 94, target: 78, capacity: 94 },
]

export const regionalPerformance = [
  { metric: 'Quality', Central: 92, Western: 88, Eastern: 86, Southern: 71 },
  { metric: 'Coverage', Central: 96, Western: 93, Eastern: 91, Southern: 82 },
  { metric: 'Capacity', Central: 89, Western: 86, Eastern: 84, Southern: 68 },
  { metric: 'Energy efficiency', Central: 82, Western: 78, Eastern: 85, Southern: 76 },
  { metric: 'Reliability', Central: 94, Western: 90, Eastern: 88, Southern: 79 },
]

export const optimizationPerformance = [
  { run: 'OPT-020', before: 81.4, after: 87.4, energy: 5.2 },
  { run: 'OPT-021', before: 82.7, after: 89.7, energy: 6.9 },
  { run: 'OPT-022', before: 83.6, after: 91.2, energy: 7.1 },
  { run: 'OPT-023', before: 84.1, after: 93.8, energy: 8.4 },
  { run: 'OPT-024', before: 81.4, after: 94.6, energy: 9.8 },
]

export const energyByRegion = [
  { region: 'Central', fourG: 48, fiveG: 80 },
  { region: 'Western', fourG: 44, fiveG: 98 },
  { region: 'Eastern', fourG: 35, fiveG: 41 },
  { region: 'Northern', fourG: 0, fiveG: 32 },
  { region: 'Southern', fourG: 39, fiveG: 0 },
]

// ---------------------------------------------------------------------------
// Demo optimization result generator
// This is a deterministic UI preview — NOT the MOA algorithm.
// ---------------------------------------------------------------------------

export function generateDemoResults(areas = mockAreas, config = defaultOptimizationConfig) {
  const recommendations = areas.map((area) => {
    const shouldUpgrade =
      area.technology === '4G' && (area.trafficDemand >= 65 || area.quality < 72)
    const recommendedTechnology = shouldUpgrade ? '5G' : area.technology

    const qualityAfter = Math.min(
      98,
      area.quality + (shouldUpgrade ? 12 : area.technology === '5G' ? 3 : 4),
    )
    const energyFactor = shouldUpgrade ? 0.91 : area.technology === '5G' ? 0.88 : 0.86
    const energyAfter = Math.round(area.energy * energyFactor * 10) / 10
    const impactAfter = Math.round(area.environmentalImpact * (energyFactor - 0.01) * 10) / 10

    let deploymentStatus = 'Stable'
    if (shouldUpgrade) {
      deploymentStatus = qualityAfter >= 80 ? 'Ready to deploy' : 'Needs review'
    }

    return {
      id: area.id,
      name: area.name,
      region: area.region,
      previousTechnology: area.technology,
      recommendedTechnology,
      qualityBefore: area.quality,
      qualityAfter,
      energyBefore: area.energy,
      energyAfter,
      impactBefore: area.environmentalImpact,
      impactAfter,
      deploymentStatus,
      change: shouldUpgrade ? 'Upgrade' : 'Retain',
    }
  })

  const before = {
    areas4G: areas.filter((area) => area.technology === '4G').length,
    areas5G: areas.filter((area) => area.technology === '5G').length,
    totalQuality: areas.reduce((sum, area) => sum + area.quality, 0),
    avgQuality:
      Math.round((areas.reduce((sum, area) => sum + area.quality, 0) / areas.length) * 10) / 10,
    energy: areas.reduce((sum, area) => sum + area.energy, 0),
    environmentalImpact: areas.reduce((sum, area) => sum + area.environmentalImpact, 0),
    resourceUtilization: 68,
  }

  const after = {
    areas4G: recommendations.filter((item) => item.recommendedTechnology === '4G').length,
    areas5G: recommendations.filter((item) => item.recommendedTechnology === '5G').length,
    totalQuality: recommendations.reduce((sum, item) => sum + item.qualityAfter, 0),
    avgQuality:
      Math.round(
        (recommendations.reduce((sum, item) => sum + item.qualityAfter, 0) / areas.length) * 10,
      ) / 10,
    energy: Math.round(recommendations.reduce((sum, item) => sum + item.energyAfter, 0)),
    environmentalImpact:
      Math.round(recommendations.reduce((sum, item) => sum + item.impactAfter, 0) * 10) / 10,
    resourceUtilization: 87,
  }

  return {
    runId: 'SIM-DEMO-024',
    generatedAt: new Date().toISOString(),
    mode: 'demo',
    config,
    before,
    after,
    recommendations,
    improvements: {
      quality: Math.round(((after.totalQuality - before.totalQuality) / before.totalQuality) * 1000) / 10,
      energy: Math.round(((before.energy - after.energy) / before.energy) * 1000) / 10,
      environment:
        Math.round(
          ((before.environmentalImpact - after.environmentalImpact) /
            before.environmentalImpact) *
            1000,
        ) / 10,
      areasChanged: recommendations.filter((item) => item.change === 'Upgrade').length,
    },
  }
}

export const mockOptimizationResults = generateDemoResults(mockAreas)

// ---------------------------------------------------------------------------
// Convergence preview
// ---------------------------------------------------------------------------

export function createDemoConvergence(maxIterations = 180, startFit = 81.4) {
  const points = []
  const step = Math.max(1, Math.ceil(maxIterations / 36))
  for (let iteration = 0; iteration <= maxIterations; iteration += step) {
    const progress = iteration / maxIterations
    const best = 94.6 - (94.6 - startFit) * Math.exp(-4.2 * progress)
    const average = best - 11 * Math.exp(-3 * progress) - 2.2 + Math.sin(iteration * 0.35) * 0.35
    points.push({
      iteration,
      best: Math.round(best * 10) / 10,
      average: Math.round(Math.max(startFit - 2, average) * 10) / 10,
    })
  }
  return points
}

export const demoConvergence = createDemoConvergence()

export const algorithmPhases = [
  {
    id: 'education',
    number: '01',
    title: 'Education phase',
    tagline: 'Explore the search space',
    description:
      'Each candidate deployment learns from the best-known configuration while exploring alternative 4G/5G assignments. This phase protects diversity and prevents early convergence.',
    icon: 'graduation',
    color: 'blue',
    stat: 'Global exploration',
  },
  {
    id: 'advice',
    number: '02',
    title: 'Advice phase',
    tagline: 'Refine promising solutions',
    description:
      'The mother solution guides candidates toward higher-quality neighborhoods, intensifying the search around promising combinations while feasibility constraints remain enforced.',
    icon: 'message',
    color: 'violet',
    stat: 'Intensification',
  },
  {
    id: 'upbringing',
    number: '03',
    title: 'Upbringing phase',
    tagline: 'Repair & converge',
    description:
      'Weak or infeasible candidates are reshaped around the best solution. Energy, environmental and quality penalties steer the population toward a deployable configuration.',
    icon: 'heart',
    color: 'emerald',
    stat: 'Constraint repair',
  },
]
