
import { RandomGenerator } from './randomGenerator';
import { SimulationConfig, SimulationData, ScenarioResults, YearlyIndicators, Employee, Retiree } from '@/types/simulation';
import { calculateConfidenceInterval } from './statistics';

interface EmployeData {
  age: number;
  salaire: number;
  annee_travail: number;
}

interface RetraiteData {
  age: number;
  salaire: number;
  annee_travail: number;
  pension: number;
}

export function runSimulation(config: SimulationConfig): SimulationData {
  const scenarios = [
    { id: 1, name: "Scénario 1: Départ à 63 ans", ageRetraite: 63, taux: [0.05, 0.06, 0.08, 0.1], coefficient: 2 },
    { id: 2, name: "Scénario 2: Départ à 65 ans", ageRetraite: 65, taux: [0.05, 0.06, 0.08, 0.1], coefficient: 2 },
    { id: 3, name: "Scénario 3: Départ à 65 ans + cotisations", ageRetraite: 65, taux: [0.06, 0.08, 0.10, 0.14], coefficient: 2 },
    { id: 4, name: "Scénario 4: Départ à 65 ans + cotisations + pensions", ageRetraite: 65, taux: [0.06, 0.08, 0.10, 0.14], coefficient: 1.5 }
  ];

  const allResults: ScenarioResults[] = [];
  const multipleSimulations: { [scenarioId: number]: YearlyIndicators[][] } = {};
  const statistics: { [scenarioId: number]: any } = {};

  // Exécuter les simulations pour chaque scénario
  scenarios.forEach(scenario => {
    const scenarioSimulations: YearlyIndicators[][] = [];
    
    // Exécuter 40 simulations par scénario
    for (let i = 0; i < config.numSimulations; i++) {
      // Germes différents pour chaque simulation comme dans le code Python
      const germes = [
        config.seedX + i * 5,
        config.seedY + i * 5,
        config.seedZ + i * 5
      ];
      
      const rng = new RandomGenerator(germes[0], germes[1], germes[2]);
      const results = simulerScenario(rng, scenario.ageRetraite, scenario.taux, scenario.coefficient);
      scenarioSimulations.push(results);
    }

    multipleSimulations[scenario.id] = scenarioSimulations;

    // Calculer les moyennes pour ce scénario
    const means = calculateMeans(scenarioSimulations);
    allResults.push({
      scenarioId: scenario.id,
      name: scenario.name,
      yearlyData: means
    });

    // Calculer les intervalles de confiance pour les années clés
    const confidenceIntervals = [2025, 2030, 2035].map(year => {
      const yearIndex = year - 2025;
      const reserves = scenarioSimulations.map(sim => sim[yearIndex].reserve);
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

    statistics[scenario.id] = {
      means,
      confidenceIntervals
    };
  });

  return {
    scenarios: allResults,
    multipleSimulations,
    statistics
  };
}

function genererEmployes(n: number, rng: RandomGenerator): EmployeData[] {
  const agesInterv: [number, number][] = [[53,63], [41,52], [31,40], [21,30]];
  const agesFreq = [20, 30, 30, 20];
  const salairesInterv: [number, number][] = [[30000,40000], [20000,30000], [15000,20000], [10000,15000], [7500,10000], [5000,7500], [3000,5000]];
  const salairesFreq = [5, 5, 10, 20, 20, 20, 20];
  const agesEmbaucheInterv: [number, number][] = [[21,24], [25,28], [29,32], [33,36], [37,40], [41,45]];
  const agesEmbaucheFreq = [5, 30, 30, 15, 15, 5];
  
  const employes: EmployeData[] = [];
  
  for (let i = 0; i < n; i++) {
    // Générer l'âge
    const [ageMin, ageMax] = rng.choisirIntervalle(agesInterv, agesFreq);
    const age = Math.round(ageMin + (ageMax - ageMin) * rng.random());
    
    // Générer le salaire
    const [salMin, salMax] = rng.choisirIntervalle(salairesInterv, salairesFreq);
    const salaire = Math.floor(salMin + (salMax - salMin) * rng.random());
    
    // Générer l'âge d'embauche (doit être <= âge actuel)
    let ageEmbauche = age + 1;
    while (ageEmbauche > age) {
      const [aeMin, aeMax] = rng.choisirIntervalle(agesEmbaucheInterv, agesEmbaucheFreq);
      ageEmbauche = Math.round(aeMin + (aeMax - aeMin) * rng.random());
    }
    
    const anneeTravail = age - ageEmbauche;
    
    employes.push({
      age,
      salaire,
      annee_travail: anneeTravail
    });
  }
  
  return employes;
}

function genererRetraites(n: number, rng: RandomGenerator, ageRetraite: number): RetraiteData[] {
  const salairesInterv: [number, number][] = [[30000,40000], [20000,30000], [15000,20000], [10000,15000], [7500,10000], [5000,7500], [3000,5000]];
  const salairesFreq = [5, 5, 10, 20, 20, 20, 20];
  const agesEmbaucheInterv: [number, number][] = [[21,24], [25,28], [29,32], [33,36], [37,40], [41,45]];
  const agesEmbaucheFreq = [5, 30, 30, 15, 15, 5];
  
  const retraites: RetraiteData[] = [];
  
  for (let i = 0; i < n; i++) {
    const age = Math.round(ageRetraite + 1 + 5 * rng.random());
    
    // Générer le salaire
    const [salMin, salMax] = rng.choisirIntervalle(salairesInterv, salairesFreq);
    const salaire = Math.floor(salMin + (salMax - salMin) * rng.random());
    
    // Générer l'âge d'embauche
    let ageEmbauche = age + 1;
    while (ageEmbauche > age) {
      const [aeMin, aeMax] = rng.choisirIntervalle(agesEmbaucheInterv, agesEmbaucheFreq);
      ageEmbauche = Math.round(aeMin + (aeMax - aeMin) * rng.random());
    }
    
    const anneeTravail = ageRetraite - ageEmbauche;
    const pension = ((anneeTravail * 2) / 100) * salaire;
    
    retraites.push({
      age,
      salaire,
      annee_travail: anneeTravail,
      pension
    });
  }
  
  return retraites;
}

function genererNouveauEmploye(rng: RandomGenerator): EmployeData {
  const agesEmbaucheInterv: [number, number][] = [[21,24], [25,28], [29,32], [33,36], [37,40], [41,45]];
  const agesEmbaucheFreq = [5, 30, 30, 15, 15, 5];
  const salairesEmbaucheInterv: [number, number][] = [[24000,32000], [16000,24000], [12000,16000], [8000,12000], [6000,8000], [4000,6000], [3000,4000]];
  const salairesEmbaucheFreq = [5, 5, 10, 20, 20, 20, 20];

  const [ageMin, ageMax] = rng.choisirIntervalle(agesEmbaucheInterv, agesEmbaucheFreq);
  const ageEmbauche = Math.round(ageMin + (ageMax - ageMin) * rng.random());

  const [salMin, salMax] = rng.choisirIntervalle(salairesEmbaucheInterv, salairesEmbaucheFreq);
  const salaire = Math.floor(salMin + (salMax - salMin) * rng.random());

  return {
    age: ageEmbauche,
    salaire,
    annee_travail: 0
  };
}

function calculerCotisation(emp: EmployeData, taux: number[]): number {
  const salaire = emp.salaire;
  let t: number;
  
  if (salaire < 5000) {
    t = taux[0];
  } else if (salaire < 7000) {
    t = taux[1];
  } else if (salaire < 10000) {
    t = taux[2];
  } else {
    t = taux[3];
  }
  
  return salaire * t * 12;
}

function calculerPension(ret: RetraiteData, coefficient: number): number {
  return ((ret.annee_travail * coefficient) / 100) * ret.salaire * 12;
}

function genererNouveauxRecrutes(rng: RandomGenerator): { nouveaux: EmployeData[], count: number } {
  const n = Math.round(250 + (400 - 250) * rng.random());
  const nouveaux: EmployeData[] = [];
  
  for (let i = 0; i < n; i++) {
    nouveaux.push(genererNouveauEmploye(rng));
  }
  
  return { nouveaux, count: n };
}

function simulerScenario(
  rng: RandomGenerator, 
  ageRetraite: number, 
  taux: number[], 
  coefficientPension: number
): YearlyIndicators[] {
  let Reserve = 200000000; // 200 millions DH
  let TotEmp = 10000;
  let TotRet = 1000;
  const resultatsAnnuels: YearlyIndicators[] = [];

  const employes = genererEmployes(10000, rng);
  const retraites = genererRetraites(1000, rng, ageRetraite);

  let retraitesEnAttente: EmployeData[] = [];
  let nouveaux: EmployeData[] = [];
  let NouvRec = 0;
  let NouvRet = 0;

  for (let annee = 2025; annee <= 2035; annee++) {
    TotEmp += NouvRec;
    TotRet += NouvRet;
    let TotPens = 0;
    let TotCotis = 0;

    // Ajouter les retraités et nouveaux employés de l'année précédente
    retraites.push(...retraitesEnAttente.map(emp => ({
      age: emp.age,
      salaire: emp.salaire,
      annee_travail: emp.annee_travail,
      pension: ((emp.annee_travail * coefficientPension) / 100) * emp.salaire
    })));
    employes.push(...nouveaux);
    retraitesEnAttente = [];
    nouveaux = [];

    // Mise à jour des salaires (augmentation de 5% tous les 5 ans)
    if ([2025, 2030, 2035].includes(annee)) {
      employes.forEach(emp => {
        emp.salaire *= 1.05;
      });
    }

    // Calcul des cotisations
    TotCotis = employes.reduce((sum, emp) => sum + calculerCotisation(emp, taux), 0);

    // Calcul des pensions
    TotPens = retraites.reduce((sum, ret) => sum + calculerPension(ret, coefficientPension), 0);

    // Mise à jour de la réserve
    Reserve += TotCotis - TotPens;

    // Stocker les résultats de l'année
    const resultatAnnee: YearlyIndicators = {
      year: annee,
      totalEmployees: Math.round(TotEmp),
      totalRetirees: Math.round(TotRet),
      newRecruits: NouvRec,
      newRetirees: NouvRet,
      totalContributions: Math.round(TotCotis),
      totalPensions: Math.round(TotPens),
      reserve: Math.round(Reserve / 1000000) // En millions
    };
    resultatsAnnuels.push(resultatAnnee);

    // Identifier les nouveaux retraités
    const aRetraiter = employes.filter(emp => emp.age >= ageRetraite);
    
    // Générer les futurs nouveaux recrutés
    const { nouveaux: nouveauxRecrutes, count } = genererNouveauxRecrutes(rng);
    nouveaux = nouveauxRecrutes;
    NouvRec = count;

    // Retirer les employés qui partent à la retraite
    aRetraiter.forEach(emp => {
      const index = employes.indexOf(emp);
      if (index > -1) {
        employes.splice(index, 1);
        retraitesEnAttente.push(emp);
      }
    });
    
    NouvRet = aRetraiter.length;

    // Vieillissement de la population
    employes.forEach(emp => {
      emp.age += 1;
      emp.annee_travail += 1;
    });
    
    retraites.forEach(ret => {
      ret.age += 1;
    });
  }

  return resultatsAnnuels;
}

function calculateMeans(simulations: YearlyIndicators[][]): YearlyIndicators[] {
  const numYears = simulations[0].length;
  const means: YearlyIndicators[] = [];

  for (let yearIndex = 0; yearIndex < numYears; yearIndex++) {
    const year = 2025 + yearIndex;
    let totalEmployees = 0;
    let totalRetirees = 0;
    let newRecruits = 0;
    let newRetirees = 0;
    let totalContributions = 0;
    let totalPensions = 0;
    let reserve = 0;

    simulations.forEach(sim => {
      const yearData = sim[yearIndex];
      totalEmployees += yearData.totalEmployees;
      totalRetirees += yearData.totalRetirees;
      newRecruits += yearData.newRecruits;
      newRetirees += yearData.newRetirees;
      totalContributions += yearData.totalContributions;
      totalPensions += yearData.totalPensions;
      reserve += yearData.reserve;
    });

    const numSims = simulations.length;
    means.push({
      year,
      totalEmployees: Math.round(totalEmployees / numSims),
      totalRetirees: Math.round(totalRetirees / numSims),
      newRecruits: Math.round(newRecruits / numSims),
      newRetirees: Math.round(newRetirees / numSims),
      totalContributions: Math.round(totalContributions / numSims),
      totalPensions: Math.round(totalPensions / numSims),
      reserve: Math.round(reserve / numSims)
    });
  }

  return means;
}
