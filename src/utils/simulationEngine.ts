
import { SimulationConfig, SimulationData, ScenarioResults, Employee, Retiree, YearlyIndicators } from '@/types/simulation';
import { RandomGenerator } from './randomGenerator';
import { calculateConfidenceInterval } from './statistics';

export function runSimulation(config: SimulationConfig): SimulationData {
  const scenarios: ScenarioResults[] = [];
  const multipleSimulations: { [scenarioId: number]: YearlyIndicators[][] } = {};
  const statistics: any = {};

  // Run 4 scenarios
  for (let scenarioId = 1; scenarioId <= 4; scenarioId++) {
    const scenarioName = getScenarioName(scenarioId);
    console.log(`Running ${scenarioName}...`);

    // Run multiple simulations for this scenario
    const allSimulations: YearlyIndicators[][] = [];
    
    for (let simIndex = 0; simIndex < config.numSimulations; simIndex++) {
      // Calculate seeds for this simulation
      const seedX = config.seedX + simIndex * 5;
      const seedY = config.seedY + simIndex * 5;
      const seedZ = config.seedZ + simIndex * 5;
      
      const rng = new RandomGenerator(seedX, seedY, seedZ);
      const simulationResult = runSingleScenario(scenarioId, rng);
      allSimulations.push(simulationResult);
    }

    multipleSimulations[scenarioId] = allSimulations;

    // Calculate statistics for this scenario
    const means = calculateMeans(allSimulations);
    const confidenceIntervals = [2025, 2030, 2035].map(year => {
      const yearIndex = year - 2025;
      const reserves = allSimulations.map(sim => sim[yearIndex].reserve);
      const ci = calculateConfidenceInterval(reserves, 0.95);
      return {
        year,
        reserve: {
          lower: ci.lower,
          upper: ci.upper,
          mean: ci.mean
        }
      };
    });

    statistics[scenarioId] = {
      means,
      confidenceIntervals
    };

    // Use first simulation as representative for scenario display
    scenarios.push({
      scenarioId,
      name: scenarioName,
      yearlyData: allSimulations[0]
    });
  }

  return {
    scenarios,
    multipleSimulations,
    statistics
  };
}

function getScenarioName(scenarioId: number): string {
  switch (scenarioId) {
    case 1: return 'Scénario 1: Retraite à 63 ans';
    case 2: return 'Scénario 2: Retraite à 65 ans';
    case 3: return 'Scénario 3: Retraite à 65 ans + Cotisations';
    case 4: return 'Scénario 4: Retraite à 65 ans + Cotisations + Pensions';
    default: return `Scénario ${scenarioId}`;
  }
}

function runSingleScenario(scenarioId: number, rng: RandomGenerator): YearlyIndicators[] {
  // Initialize employees and retirees
  const employees = generateInitialEmployees(rng);
  const retirees = generateInitialRetirees(rng);
  let reserve = 200000000; // 200 Million DH

  const yearlyData: YearlyIndicators[] = [];

  for (let year = 2025; year <= 2035; year++) {
    // Apply salary increases every 5 years
    if (year === 2025 || year === 2030 || year === 2035) {
      employees.forEach(emp => {
        if (!emp.isRetired) {
          emp.salary *= 1.05; // 5% increase
        }
      });
    }

    // Process retirements
    const retirementAge = (scenarioId === 1) ? 63 : 65;
    const newRetirees = processRetirements(employees, retirees, year, retirementAge, scenarioId);

    // Process new recruitments
    const newRecruits = processRecruitments(employees, year, rng);

    // Calculate contributions and pensions
    const totalContributions = calculateContributions(employees, scenarioId);
    const totalPensions = calculatePensions(retirees);

    // Update reserve
    reserve = reserve + totalContributions - totalPensions;

    // Record yearly indicators
    yearlyData.push({
      year,
      totalEmployees: employees.filter(e => !e.isRetired).length,
      totalRetirees: retirees.length,
      totalContributions,
      totalPensions,
      reserve,
      newRetirees,
      newRecruits
    });
  }

  return yearlyData;
}

function generateInitialEmployees(rng: RandomGenerator): Employee[] {
  const employees: Employee[] = [];
  
  // Age distribution: [53-63]: 20%, [41-52]: 30%, [31-40]: 30%, [21-30]: 20%
  const ageRanges = [
    { min: 53, max: 63, freq: 0.20 },
    { min: 41, max: 52, freq: 0.30 },
    { min: 31, max: 40, freq: 0.30 },
    { min: 21, max: 30, freq: 0.20 }
  ];

  // Salary distribution
  const salaryRanges = [
    { min: 30000, max: 40000, freq: 0.05 },
    { min: 20000, max: 30000, freq: 0.05 },
    { min: 15000, max: 20000, freq: 0.10 },
    { min: 10000, max: 15000, freq: 0.20 },
    { min: 7500, max: 10000, freq: 0.20 },
    { min: 5000, max: 7500, freq: 0.20 },
    { min: 3000, max: 5000, freq: 0.20 }
  ];

  for (let i = 0; i < 10000; i++) {
    const ageRange = selectFromDistribution(ageRanges, rng);
    const salaryRange = selectFromDistribution(salaryRanges, rng);
    
    employees.push({
      id: i,
      age: Math.floor(rng.random() * (ageRange.max - ageRange.min + 1)) + ageRange.min,
      salary: Math.floor(rng.random() * (salaryRange.max - salaryRange.min + 1)) + salaryRange.min,
      startYear: 2025 - (Math.floor(rng.random() * 30) + 10), // Assuming 10-40 years of service
      isRetired: false
    });
  }

  return employees;
}

function generateInitialRetirees(rng: RandomGenerator): Retiree[] {
  const retirees: Retiree[] = [];
  
  for (let i = 0; i < 1000; i++) {
    const yearsWorked = Math.floor(rng.random() * 30) + 15; // 15-45 years
    const lastSalary = Math.floor(rng.random() * 35000) + 5000; // 5000-40000 DH
    const pension = (yearsWorked * 2 / 100) * lastSalary;
    
    retirees.push({
      id: i,
      pension,
      retirementAge: 63,
      yearsWorked
    });
  }

  return retirees;
}

function selectFromDistribution(ranges: any[], rng: RandomGenerator): any {
  const rand = rng.random();
  let cumulative = 0;
  
  for (const range of ranges) {
    cumulative += range.freq;
    if (rand <= cumulative) {
      return range;
    }
  }
  
  return ranges[ranges.length - 1];
}

function processRetirements(employees: Employee[], retirees: Retiree[], currentYear: number, retirementAge: number, scenarioId: number): number {
  let newRetireesCount = 0;
  
  employees.forEach(emp => {
    if (!emp.isRetired && (currentYear - emp.age + (2025 - currentYear)) >= retirementAge) {
      emp.isRetired = true;
      const yearsWorked = currentYear - emp.startYear;
      
      // Calculate pension based on scenario
      let pensionMultiplier = 2.0; // Default 2%
      if (scenarioId === 4) {
        pensionMultiplier = 1.5; // Reduced to 1.5% for scenario 4
      }
      
      const pension = (yearsWorked * pensionMultiplier / 100) * emp.salary;
      
      retirees.push({
        id: retirees.length,
        pension,
        retirementAge,
        yearsWorked
      });
      
      newRetireesCount++;
    }
  });
  
  return newRetireesCount;
}

function processRecruitments(employees: Employee[], currentYear: number, rng: RandomGenerator): number {
  // Random number of new recruits between 250 and 400
  const newRecruitsCount = Math.floor(rng.random() * 151) + 250;
  
  // Age distribution for new recruits
  const ageRanges = [
    { min: 21, max: 24, freq: 0.05 },
    { min: 25, max: 28, freq: 0.30 },
    { min: 29, max: 32, freq: 0.30 },
    { min: 33, max: 36, freq: 0.15 },
    { min: 37, max: 40, freq: 0.15 },
    { min: 41, max: 45, freq: 0.05 }
  ];

  // Salary distribution for new recruits
  const salaryRanges = [
    { min: 24000, max: 32000, freq: 0.05 },
    { min: 16000, max: 24000, freq: 0.05 },
    { min: 12000, max: 16000, freq: 0.10 },
    { min: 8000, max: 12000, freq: 0.20 },
    { min: 6000, max: 8000, freq: 0.20 },
    { min: 4000, max: 6000, freq: 0.20 },
    { min: 3000, max: 4000, freq: 0.20 }
  ];

  for (let i = 0; i < newRecruitsCount; i++) {
    const ageRange = selectFromDistribution(ageRanges, rng);
    const salaryRange = selectFromDistribution(salaryRanges, rng);
    
    employees.push({
      id: employees.length,
      age: Math.floor(rng.random() * (ageRange.max - ageRange.min + 1)) + ageRange.min,
      salary: Math.floor(rng.random() * (salaryRange.max - salaryRange.min + 1)) + salaryRange.min,
      startYear: currentYear,
      isRetired: false
    });
  }
  
  return newRecruitsCount;
}

function calculateContributions(employees: Employee[], scenarioId: number): number {
  let totalContributions = 0;
  
  // Contribution rates based on scenario
  const getContributionRate = (salary: number): number => {
    if (scenarioId === 1 || scenarioId === 2) {
      // Original rates
      if (salary < 5000) return 0.05;
      if (salary >= 5000 && salary < 7000) return 0.06;
      if (salary >= 7000 && salary < 10000) return 0.08;
      return 0.10;
    } else {
      // Increased rates for scenarios 3 and 4
      if (salary < 5000) return 0.06;
      if (salary >= 5000 && salary < 7000) return 0.08;
      if (salary >= 7000 && salary < 10000) return 0.10;
      return 0.14;
    }
  };

  employees.forEach(emp => {
    if (!emp.isRetired) {
      const monthlyContribution = emp.salary * getContributionRate(emp.salary);
      totalContributions += monthlyContribution * 12; // Annual contribution
    }
  });
  
  return totalContributions;
}

function calculatePensions(retirees: Retiree[]): number {
  return retirees.reduce((total, retiree) => total + (retiree.pension * 12), 0);
}

function calculateMeans(allSimulations: YearlyIndicators[][]): YearlyIndicators[] {
  const numYears = allSimulations[0].length;
  const means: YearlyIndicators[] = [];

  for (let yearIndex = 0; yearIndex < numYears; yearIndex++) {
    const yearData = allSimulations.map(sim => sim[yearIndex]);
    
    means.push({
      year: yearData[0].year,
      totalEmployees: Math.round(yearData.reduce((sum, d) => sum + d.totalEmployees, 0) / yearData.length),
      totalRetirees: Math.round(yearData.reduce((sum, d) => sum + d.totalRetirees, 0) / yearData.length),
      totalContributions: yearData.reduce((sum, d) => sum + d.totalContributions, 0) / yearData.length,
      totalPensions: yearData.reduce((sum, d) => sum + d.totalPensions, 0) / yearData.length,
      reserve: yearData.reduce((sum, d) => sum + d.reserve, 0) / yearData.length,
      newRetirees: Math.round(yearData.reduce((sum, d) => sum + d.newRetirees, 0) / yearData.length),
      newRecruits: Math.round(yearData.reduce((sum, d) => sum + d.newRecruits, 0) / yearData.length)
    });
  }

  return means;
}
