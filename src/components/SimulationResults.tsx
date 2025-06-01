
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, Users, DollarSign, PiggyBank, UserPlus, UserMinus } from 'lucide-react';
import { SimulationData } from '@/types/simulation';
import { formatCurrency, formatNumber } from '@/utils/formatters';

interface SimulationResultsProps {
  data: SimulationData | null;
  isLoading: boolean;
}

const SimulationResults: React.FC<SimulationResultsProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-64" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Aucune simulation exécutée</h3>
            <p className="text-gray-600 mt-2">
              Configurez et lancez une simulation dans l'onglet Configuration pour voir les résultats.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const lastYear = data.results[data.results.length - 1];
  const firstYear = data.results[0];
  const reserveEvolution = ((lastYear.reserve - firstYear.reserve) / firstYear.reserve) * 100;

  // Fonction pour créer un tableau par année avec les 40 simulations
  const renderYearTable = (year: number) => {
    const yearIndex = year - 2025;
    
    return (
      <Card key={year}>
        <CardHeader>
          <CardTitle>Résultats des {data.multipleSimulations.length} Simulations - Année {year}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Simulation</TableHead>
                  <TableHead className="text-right">Employés</TableHead>
                  <TableHead className="text-right">Retraités</TableHead>
                  <TableHead className="text-right">Nouv. Recrues</TableHead>
                  <TableHead className="text-right">Nouv. Retraités</TableHead>
                  <TableHead className="text-right">Cotisations (M DH)</TableHead>
                  <TableHead className="text-right">Pensions (M DH)</TableHead>
                  <TableHead className="text-right">Réserve (M DH)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.multipleSimulations.map((simulation, simIndex) => {
                  const yearData = simulation[yearIndex];
                  return (
                    <TableRow key={simIndex}>
                      <TableCell className="font-medium">Sim {simIndex + 1}</TableCell>
                      <TableCell className="text-right">{formatNumber(yearData.totalEmployees)}</TableCell>
                      <TableCell className="text-right">{formatNumber(yearData.totalRetirees)}</TableCell>
                      <TableCell className="text-right">{formatNumber(yearData.newRecruits)}</TableCell>
                      <TableCell className="text-right">{formatNumber(yearData.newRetirees)}</TableCell>
                      <TableCell className="text-right">{(yearData.totalContributions / 1000000).toFixed(1)}</TableCell>
                      <TableCell className="text-right">{(yearData.totalPensions / 1000000).toFixed(1)}</TableCell>
                      <TableCell className="text-right font-semibold">{yearData.reserve.toFixed(1)}</TableCell>
                    </TableRow>
                  );
                })}
                {/* Ligne Moyenne */}
                <TableRow className="bg-gray-100 font-semibold border-t-2">
                  <TableCell>MOYENNE</TableCell>
                  <TableCell className="text-right">{formatNumber(data.results[yearIndex].totalEmployees)}</TableCell>
                  <TableCell className="text-right">{formatNumber(data.results[yearIndex].totalRetirees)}</TableCell>
                  <TableCell className="text-right">{formatNumber(data.results[yearIndex].newRecruits)}</TableCell>
                  <TableCell className="text-right">{formatNumber(data.results[yearIndex].newRetirees)}</TableCell>
                  <TableCell className="text-right">{(data.results[yearIndex].totalContributions / 1000000).toFixed(1)}</TableCell>
                  <TableCell className="text-right">{(data.results[yearIndex].totalPensions / 1000000).toFixed(1)}</TableCell>
                  <TableCell className="text-right">{data.results[yearIndex].reserve.toFixed(1)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Tableau de la réserve pour toutes les simulations sur toutes les années
  const renderAllSimulationsReserveTable = () => {
    const years = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
    
    return (
      <Card>
        <CardHeader>
          <CardTitle>Réserve de la Caisse - Toutes les {data.multipleSimulations.length} Simulations (2025-2035)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Simulation</TableHead>
                  {years.map(year => (
                    <TableHead key={year} className="text-right">{year}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.multipleSimulations.map((simulation, simIndex) => (
                  <TableRow key={simIndex}>
                    <TableCell className="font-medium">Sim {simIndex + 1}</TableCell>
                    {simulation.map((yearData, yearIndex) => (
                      <TableCell key={yearIndex} className="text-right">
                        {yearData.reserve.toFixed(1)}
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
  };

  return (
    <div className="space-y-6">
      {/* En-tête du scénario */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{data.scenario.name}</CardTitle>
            <Badge variant={reserveEvolution >= 0 ? "default" : "destructive"}>
              {reserveEvolution >= 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {reserveEvolution.toFixed(1)}% (2025-2035)
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <strong>Âge de retraite :</strong> {data.scenario.ageRetraite} ans
            </div>
            <div>
              <strong>Coefficient pension :</strong> {data.scenario.coefficient}%
            </div>
            <div>
              <strong>Simulations exécutées :</strong> {data.multipleSimulations.length}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Indicateurs clés pour 2035 */}
      <Card>
        <CardHeader>
          <CardTitle>Indicateurs Clés - Année 2035 (Moyennes)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Employés Actifs</p>
                  <p className="text-2xl font-bold text-blue-900">{formatNumber(lastYear.totalEmployees)}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Retraités</p>
                  <p className="text-2xl font-bold text-green-900">{formatNumber(lastYear.totalRetirees)}</p>
                </div>
                <UserMinus className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600">Cotisations Annuelles</p>
                  <p className="text-2xl font-bold text-yellow-900">{formatCurrency(lastYear.totalContributions)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-yellow-600" />
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">Réserve</p>
                  <p className="text-2xl font-bold text-purple-900">{lastYear.reserve}M DH</p>
                </div>
                <PiggyBank className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableaux des résultats par année clé (2025, 2030, 2035) */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Tableaux Détaillés des {data.multipleSimulations.length} Simulations par Année</h3>
        {[2025, 2030, 2035].map(year => renderYearTable(year))}
      </div>

      {/* Tableau de toutes les réserves */}
      {renderAllSimulationsReserveTable()}

      {/* Tableau des résultats annuels moyens */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution Annuelle (Moyennes sur {data.multipleSimulations.length} simulations)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Année</TableHead>
                  <TableHead className="text-right">Employés</TableHead>
                  <TableHead className="text-right">Retraités</TableHead>
                  <TableHead className="text-right">Nouv. Recrues</TableHead>
                  <TableHead className="text-right">Nouv. Retraités</TableHead>
                  <TableHead className="text-right">Cotisations (M DH)</TableHead>
                  <TableHead className="text-right">Pensions (M DH)</TableHead>
                  <TableHead className="text-right">Réserve (M DH)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.results.map((year, index) => (
                  <TableRow key={year.year} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                    <TableCell className="py-2 font-medium">{year.year}</TableCell>
                    <TableCell className="text-right py-2">{formatNumber(year.totalEmployees)}</TableCell>
                    <TableCell className="text-right py-2">{formatNumber(year.totalRetirees)}</TableCell>
                    <TableCell className="text-right py-2">{formatNumber(year.newRecruits)}</TableCell>
                    <TableCell className="text-right py-2">{formatNumber(year.newRetirees)}</TableCell>
                    <TableCell className="text-right py-2">{(year.totalContributions / 1000000).toFixed(1)}</TableCell>
                    <TableCell className="text-right py-2">{(year.totalPensions / 1000000).toFixed(1)}</TableCell>
                    <TableCell className="text-right py-2 font-semibold">{year.reserve}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Intervalles de confiance */}
      <Card>
        <CardHeader>
          <CardTitle>Intervalles de Confiance 95% - Réserve</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Année</TableHead>
                  <TableHead className="text-right">Moyenne (M DH)</TableHead>
                  <TableHead className="text-right">Borne Inférieure (M DH)</TableHead>
                  <TableHead className="text-right">Borne Supérieure (M DH)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.statistics.confidenceIntervals.map((ci, index) => (
                  <TableRow key={ci.year} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                    <TableCell className="py-2 font-medium">{ci.year}</TableCell>
                    <TableCell className="text-right py-2 font-semibold">{ci.reserve.mean.toFixed(1)}</TableCell>
                    <TableCell className="text-right py-2">{ci.reserve.lower.toFixed(1)}</TableCell>
                    <TableCell className="text-right py-2">{ci.reserve.upper.toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimulationResults;
