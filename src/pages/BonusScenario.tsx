
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calculator } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { RandomGenerator } from '@/utils/randomGenerator';
import { YearlyIndicators } from '@/types/simulation';
import { simulateBonusScenario, calculateBonusMeans } from '@/utils/bonusScenarioEngine';

interface BonusScenarioConfig {
  numSimulations: number;
  seedX: number;
  seedY: number;
  seedZ: number;
}

interface BonusScenarioResults {
  singleSimulation?: YearlyIndicators[];
  multipleSimulations?: YearlyIndicators[][];
  means?: YearlyIndicators[];
}

const BonusScenario = () => {
  const [config, setConfig] = useState<BonusScenarioConfig>({
    numSimulations: 1,
    seedX: 1000,
    seedY: 2000,
    seedZ: 3000
  });
  const [results, setResults] = useState<BonusScenarioResults | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const { toast } = useToast();

  const validateConfig = (): boolean => {
    if (config.numSimulations !== 1 && config.numSimulations < 30) {
      toast({
        title: "Erreur de validation",
        description: "Le nombre de simulations doit être 1 ou supérieur ou égal à 30",
        variant: "destructive"
      });
      return false;
    }

    if (config.seedX <= 0 || config.seedX > 30000 ||
        config.seedY <= 0 || config.seedY > 30000 ||
        config.seedZ <= 0 || config.seedZ > 30000) {
      toast({
        title: "Erreur de validation",
        description: "Chaque germe doit être strictement supérieur à 0 et inférieur ou égal à 30000",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const runBonusSimulation = () => {
    if (!validateConfig()) return;

    setIsSimulating(true);
    
    setTimeout(() => {
      try {
        const simulationResults = runBonusScenarioSimulation(config);
        setResults(simulationResults);
        toast({
          title: "Simulation terminée",
          description: "Le scénario bonus a été simulé avec succès",
        });
      } catch (error) {
        console.error('Erreur simulation:', error);
        toast({
          title: "Erreur",
          description: "Une erreur est survenue pendant la simulation",
          variant: "destructive"
        });
      } finally {
        setIsSimulating(false);
      }
    }, 1000);
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('fr-FR').format(num);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
            <ArrowLeft className="w-4 h-4" />
            Retour à la page principale
          </Link>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Scénario Bonus - Système Avancé
          </h1>
          <Badge variant="secondary" className="mb-4">
            Âge de retraite: 63 ans | Taux pension: 2% | Cotisations variables
          </Badge>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Simulation spéciale avec un système de cotisation progressif basé sur le salaire
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Configuration du Scénario Bonus
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="numSimulations">Nombre de simulations</Label>
                <Input
                  id="numSimulations"
                  type="number"
                  value={config.numSimulations}
                  onChange={(e) => setConfig(prev => ({ ...prev, numSimulations: parseInt(e.target.value) }))}
                  min="1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  1 pour simulation unique, ou ≥30 pour moyennes
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label htmlFor="seedX">Germe X</Label>
                  <Input
                    id="seedX"
                    type="number"
                    value={config.seedX}
                    onChange={(e) => setConfig(prev => ({ ...prev, seedX: parseInt(e.target.value) }))}
                    min="1"
                    max="30000"
                  />
                </div>
                <div>
                  <Label htmlFor="seedY">Germe Y</Label>
                  <Input
                    id="seedY"
                    type="number"
                    value={config.seedY}
                    onChange={(e) => setConfig(prev => ({ ...prev, seedY: parseInt(e.target.value) }))}
                    min="1"
                    max="30000"
                  />
                </div>
                <div>
                  <Label htmlFor="seedZ">Germe Z</Label>
                  <Input
                    id="seedZ"
                    type="number"
                    value={config.seedZ}
                    onChange={(e) => setConfig(prev => ({ ...prev, seedZ: parseInt(e.target.value) }))}
                    min="1"
                    max="30000"
                  />
                </div>
              </div>

              <Button 
                onClick={runBonusSimulation} 
                disabled={isSimulating}
                className="w-full"
              >
                {isSimulating ? 'Simulation en cours...' : 'Lancer la Simulation Bonus'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spécifications du Scénario Bonus</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Âge de retraite:</span>
                  <span>63 ans</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Taux de pension:</span>
                  <span>2% par année</span>
                </div>
                <div className="border-t pt-3">
                  <p className="font-medium mb-2">Système de cotisation:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Salaire &lt; 5 000 DH: 5%</li>
                    <li>• Salaire 5 000-7 000 DH: 6%</li>
                    <li>• Salaire 7 000-10 000 DH: 8%</li>
                    <li>• Salaire ≥ 10 000 DH: Fonction progressive (max 20%)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {isSimulating && (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Simulation du scénario bonus en cours...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {results && !isSimulating && (
          <div className="space-y-6">
            {results.singleSimulation && (
              <Card>
                <CardHeader>
                  <CardTitle>Résultats de la Simulation Unique - Scénario Bonus</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Année</TableHead>
                          <TableHead className="text-right">Employés</TableHead>
                          <TableHead className="text-right">Retraités</TableHead>
                          <TableHead className="text-right">Nouveaux Recrutés</TableHead>
                          <TableHead className="text-right">Nouveaux Retraités</TableHead>
                          <TableHead className="text-right">Cotisations (DH)</TableHead>
                          <TableHead className="text-right">Pensions (DH)</TableHead>
                          <TableHead className="text-right">Réserve (M DH)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {results.singleSimulation.map((yearData) => (
                          <TableRow key={yearData.year}>
                            <TableCell className="font-medium">{yearData.year}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalEmployees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalRetirees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.newRecruits)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.newRetirees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalContributions)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalPensions)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.reserve)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {results.means && (
              <Card>
                <CardHeader>
                  <CardTitle>Moyennes des Simulations Multiples - Scénario Bonus</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Année</TableHead>
                          <TableHead className="text-right">Employés (Moy.)</TableHead>
                          <TableHead className="text-right">Retraités (Moy.)</TableHead>
                          <TableHead className="text-right">Nouveaux Recrutés (Moy.)</TableHead>
                          <TableHead className="text-right">Nouveaux Retraités (Moy.)</TableHead>
                          <TableHead className="text-right">Cotisations (Moy.)</TableHead>
                          <TableHead className="text-right">Pensions (Moy.)</TableHead>
                          <TableHead className="text-right">Réserve (Moy.)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {results.means.map((yearData) => (
                          <TableRow key={yearData.year}>
                            <TableCell className="font-medium">{yearData.year}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalEmployees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalRetirees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.newRecruits)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.newRetirees)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalContributions)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.totalPensions)}</TableCell>
                            <TableCell className="text-right">{formatNumber(yearData.reserve)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Fonction de simulation du scénario bonus
function runBonusScenarioSimulation(config: BonusScenarioConfig): BonusScenarioResults {
  const allResults: YearlyIndicators[][] = [];
  
  for (let i = 0; i < config.numSimulations; i++) {
    const germes = [
      config.seedX + i * 5,
      config.seedY + i * 5,
      config.seedZ + i * 5
    ];
    
    const rng = new RandomGenerator(germes[0], germes[1], germes[2]);
    const results = simulateBonusScenario(rng);
    allResults.push(results);
  }

  if (config.numSimulations === 1) {
    return { singleSimulation: allResults[0] };
  } else {
    const means = calculateBonusMeans(allResults);
    return { multipleSimulations: allResults, means };
  }
}

export default BonusScenario;
