
export interface Employee {
  id: number;
  age: number;
  salary: number;
  startYear: number;
  isRetired: boolean;
}

export interface Retiree {
  id: number;
  pension: number;
  retirementAge: number;
  yearsWorked: number;
}

export interface YearlyIndicators {
  year: number;
  totalEmployees: number;
  totalRetirees: number;
  totalContributions: number;
  totalPensions: number;
  reserve: number;
  newRetirees: number;
  newRecruits: number;
}

export interface ScenarioResults {
  scenarioId: number;
  name: string;
  yearlyData: YearlyIndicators[];
}

export interface SimulationConfig {
  numSimulations: number;
  seedX: number;
  seedY: number;
  seedZ: number;
}

export interface SimulationData {
  scenarios: ScenarioResults[];
  multipleSimulations: {
    [scenarioId: number]: YearlyIndicators[][];
  };
  statistics: {
    [scenarioId: number]: {
      means: YearlyIndicators[];
      confidenceIntervals: {
        year: number;
        reserve: {
          lower: number;
          upper: number;
          mean: number;
        };
      }[];
    };
  };
}
