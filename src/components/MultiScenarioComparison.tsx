
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { SimulationData } from '@/types/simulation';
import { calculateConfidenceInterval } from '@/utils/statistics';

interface MultiScenarioComparisonProps {
  data: SimulationData[] | null;
  isLoading: boolean;
}

const MultiScenarioComparison: React.FC<MultiScenarioComparisonProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Simulation des 4 scénarios en cours...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Aucune simulation multi-scénarios</h3>
            <p className="text-gray-600 mt-2">
              Lancez une simulation multi-scénarios pour voir la comparaison.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const years = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
  const keyYears = [2025, 2030, 2035];

  // Tableau récapitulatif des réserves moyennes pour les 4 scénarios
  const renderReserveComparisonTable = () => (
    <Card>
      <CardHeader>
        <CardTitle>Réserve Moyenne de la Caisse (2025-2035) - Comparaison des 4 Scénarios</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Année</TableHead>
                <TableHead className="text-right">Scénario 1 (M DH)</TableHead>
                <TableHead className="text-right">Scénario 2 (M DH)</TableHead>
                <TableHead className="text-right">Scénario 3 (M DH)</TableHead>
                <TableHead className="text-right">Scénario 4 (M DH)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {years.map((year, yearIndex) => (
                <TableRow key={year}>
                  <TableCell className="font-medium">{year}</TableCell>
                  {data.map((scenario, scenarioIndex) => (
                    <TableCell key={scenarioIndex} className="text-right">
                      {scenario.results[yearIndex].reserve.toFixed(1)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );

  // Tableau des intervalles de confiance pour les années clés
  const renderConfidenceIntervalsTable = () => (
    <Card>
      <CardHeader>
        <CardTitle>Intervalles de Confiance 95% - Réserve de la Caisse (Années Clés)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {keyYears.map(year => {
            const yearIndex = year - 2025;
            return (
              <div key={year}>
                <h4 className="font-semibold mb-3 text-lg">Année {year}</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Scénario</TableHead>
                      <TableHead className="text-right">Moyenne (M DH)</TableHead>
                      <TableHead className="text-right">Borne Inf. (M DH)</TableHead>
                      <TableHead className="text-right">Borne Sup. (M DH)</TableHead>
                      <TableHead className="text-right">Marge d'erreur</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((scenario, index) => {
                      const reserves = scenario.multipleSimulations.map(sim => sim[yearIndex].reserve);
                      const ci = calculateConfidenceInterval(reserves, 0.95);
                      
                      return (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            <Badge variant="outline">Scénario {index + 1}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {ci.mean.toFixed(1)}
                          </TableCell>
                          <TableCell className="text-right">
                            {ci.lower.toFixed(1)}
                          </TableCell>
                          <TableCell className="text-right">
                            {ci.upper.toFixed(1)}
                          </TableCell>
                          <TableCell className="text-right">
                            ±{ci.marginOfError.toFixed(1)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <CardTitle>Comparaison Multi-Scénarios - Analyse Complète</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Analyse comparative des 4 scénarios de réforme du système de retraite sur {data[0].multipleSimulations.length} simulations.
          </p>
        </CardContent>
      </Card>

      {/* 1. Tableau récapitulatif des réserves moyennes pour les 4 scénarios */}
      {renderReserveComparisonTable()}

      {/* 2. Intervalles de confiance à 95% pour les années clés */}
      {renderConfidenceIntervalsTable()}
    </div>
  );
};

export default MultiScenarioComparison;
