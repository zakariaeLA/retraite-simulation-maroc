
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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

      {/* Tableau des résultats annuels */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution Annuelle (Moyennes sur {data.multipleSimulations.length} simulations)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Année</th>
                  <th className="text-right py-2">Employés</th>
                  <th className="text-right py-2">Retraités</th>
                  <th className="text-right py-2">Nouv. Recrues</th>
                  <th className="text-right py-2">Nouv. Retraités</th>
                  <th className="text-right py-2">Cotisations (M DH)</th>
                  <th className="text-right py-2">Pensions (M DH)</th>
                  <th className="text-right py-2">Réserve (M DH)</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((year, index) => (
                  <tr key={year.year} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="py-2 font-medium">{year.year}</td>
                    <td className="text-right py-2">{formatNumber(year.totalEmployees)}</td>
                    <td className="text-right py-2">{formatNumber(year.totalRetirees)}</td>
                    <td className="text-right py-2">{formatNumber(year.newRecruits)}</td>
                    <td className="text-right py-2">{formatNumber(year.newRetirees)}</td>
                    <td className="text-right py-2">{(year.totalContributions / 1000000).toFixed(1)}</td>
                    <td className="text-right py-2">{(year.totalPensions / 1000000).toFixed(1)}</td>
                    <td className="text-right py-2 font-semibold">{year.reserve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Année</th>
                  <th className="text-right py-2">Moyenne (M DH)</th>
                  <th className="text-right py-2">Borne Inférieure (M DH)</th>
                  <th className="text-right py-2">Borne Supérieure (M DH)</th>
                </tr>
              </thead>
              <tbody>
                {data.statistics.confidenceIntervals.map((ci, index) => (
                  <tr key={ci.year} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="py-2 font-medium">{ci.year}</td>
                    <td className="text-right py-2 font-semibold">{ci.reserve.mean.toFixed(1)}</td>
                    <td className="text-right py-2">{ci.reserve.lower.toFixed(1)}</td>
                    <td className="text-right py-2">{ci.reserve.upper.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimulationResults;
