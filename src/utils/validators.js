export function validateArea(values) {
  const errors = {}
  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Area name must contain at least 2 characters.'
  }
  if (!values.city || values.city.trim().length < 2) {
    errors.city = 'City is required.'
  }
  if (!values.region) {
    errors.region = 'Select a region.'
  }
  if (!values.population || Number(values.population) <= 0) {
    errors.population = 'Population must be greater than zero.'
  }
  if (!values.users || Number(values.users) <= 0) {
    errors.users = 'Number of users must be greater than zero.'
  } else if (Number(values.users) > Number(values.population)) {
    errors.users = 'Active users cannot exceed the total population.'
  }
  if (!values.trafficDemand && values.trafficDemand !== 0) {
    errors.trafficDemand = 'Traffic demand is required.'
  } else if (Number(values.trafficDemand) < 0 || Number(values.trafficDemand) > 100) {
    errors.trafficDemand = 'Traffic demand must be between 0 and 100.'
  }
  if (!values.technology) {
    errors.technology = 'Select a technology.'
  }
  if (values.quality === '' || Number(values.quality) < 0 || Number(values.quality) > 100) {
    errors.quality = 'Quality must be between 0 and 100.'
  }
  if (!values.energy || Number(values.energy) <= 0) {
    errors.energy = 'Energy consumption must be greater than zero.'
  }
  if (
    values.environmentalImpact === '' ||
    Number(values.environmentalImpact) < 0 ||
    Number(values.environmentalImpact) > 100
  ) {
    errors.environmentalImpact = 'Environmental impact must be between 0 and 100.'
  }
  return errors
}

export function validateOptimizationConfig(config) {
  const errors = {}
  const areaCount = Number(config.areaCount)
  if (!Number.isFinite(areaCount) || areaCount < 1 || areaCount > 100) {
    errors.areaCount = 'Areas must be between 1 and 100.'
  }
  if (!config.resourceBudget || Number(config.resourceBudget) < 100) {
    errors.resourceBudget = 'Resource budget must be at least 100 units.'
  }
  if (Number(config.initial4G) + Number(config.areaCount - config.initial4G) !== areaCount) {
    errors.initial4G = 'Initial deployment must cover every area.'
  }
  if (!config.maxEnvironmentalImpact || Number(config.maxEnvironmentalImpact) < 50) {
    errors.maxEnvironmentalImpact = 'Environmental budget must be at least 50 tCO₂e.'
  }
  if (!config.maxEnergyConsumption || Number(config.maxEnergyConsumption) < 50) {
    errors.maxEnergyConsumption = 'Energy budget must be at least 50 MWh.'
  }
  if (
    config.minNetworkQuality === '' ||
    Number(config.minNetworkQuality) < 0 ||
    Number(config.minNetworkQuality) > 100
  ) {
    errors.minNetworkQuality = 'Quality threshold must be between 0 and 100.'
  }
  if (
    config.minAreaQuality === '' ||
    Number(config.minAreaQuality) < 0 ||
    Number(config.minAreaQuality) > 100
  ) {
    errors.minAreaQuality = 'Per-area quality must be between 0 and 100.'
  } else if (Number(config.minAreaQuality) > Number(config.minNetworkQuality)) {
    errors.minAreaQuality = 'Per-area minimum cannot exceed the average threshold.'
  }
  if (Number(config.populationSize) < 5 || Number(config.populationSize) > 200) {
    errors.populationSize = 'Population size must be between 5 and 200.'
  }
  if (Number(config.maxIterations) < 10 || Number(config.maxIterations) > 1000) {
    errors.maxIterations = 'Iterations must be between 10 and 1,000.'
  }
  if (Number(config.mutationRate) < 0 || Number(config.mutationRate) > 1) {
    errors.mutationRate = 'Mutation rate must be between 0 and 1.'
  }
  return errors
}
