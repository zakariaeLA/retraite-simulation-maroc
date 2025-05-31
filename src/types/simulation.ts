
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

export interface ScenarioConfig {
  id: number;
  name: string;
  ageRetraite: number;
  taux: number[];
  coefficient: number;
}

export interface SimulationConfig {
  numSimulations: number;
  seedX: number;
  seedY: number;
  seedZ: number;
  selectedScenario: number;
}

export interface SimulationData {
  scenario: ScenarioConfig;
  results: YearlyIndicators[];
  multipleSimulations: YearlyIndicators[][];
  statistics: {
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
}
