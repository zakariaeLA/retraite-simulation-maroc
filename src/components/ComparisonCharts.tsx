
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Loader2, BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';
import { SimulationData } from '@/types/simulation';
import { formatCurrency } from '@/utils/formatters';

interface ComparisonChartsProps {
  data: SimulationData | null;
  isLoading: boolean;
}

const ComparisonCharts: React.FC<ComparisonChartsProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-lg">Génération des graphiques...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="text-center p-12">
          <p className="text-lg text-gray-500">Aucune donnée à afficher</p>
          <p className="text-sm text-gray-400">Lancez d'abord une simulation</p>
        </CardContent>
      </Card>
    );
  }

  // Prepare data for comparison charts
  const reserveComparisonData = data.scenarios[0].yearlyData.map((_, index) => {
    const yearData: any = {
      year: data.scenarios[0].yearlyData[index].year
    };
    
    data.scenarios.forEach((scenario) => {
      yearData[`scenario${scenario.scenarioId}`] = scenario.yearlyData[index].reserve;
    });
    
    return yearData;
  });

  const employeesComparisonData = data.scenarios[0].yearlyData.map((_, index) => {
    const yearData: any = {
      year: data.scenarios[0].yearlyData[index].year
    };
    
    data.scenarios.forEach((scenario) => {
      yearData[`scenario${scenario.scenarioId}`] = scenario.yearlyData[index].totalEmployees;
    });
    
    return yearData;
  });

  const retireesComparisonData = data.scenarios[0].yearlyData.map((_, index) => {
    const yearData: any = {
      year: data.scenarios[0].yearlyData[index].year
    };
    
    data.scenarios.forEach((scenario) => {
      yearData[`scenario${scenario.scenarioId}`] = scenario.yearlyData[index].totalRetirees;
    });
    
    return yearData;
  });

  // Confidence intervals data for 2025, 2030, 2035
  const confidenceData = [2025, 2030, 2035].map(year => {
    const yearData: any = { year };
    Object.entries(data.statistics).forEach(([scenarioId, stats]) => {
      const ci = stats.confidenceIntervals.find(c => c.year === year);
      if (ci) {
        yearData[`scenario${scenarioId}_mean`] = ci.reserve.mean;
        yearData[`scenario${scenarioId}_lower`] = ci.reserve.lower;
        yearData[`scenario${scenarioId}_upper`] = ci.reserve.upper;
      }
    });
    return yearData;
  });

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
  const scenarioNames = ['Scénario 1', 'Scénario 2', 'Scénario 3', 'Scénario 4'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Évolution de la Réserve par Scénario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={reserveComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}M`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                {data.scenarios.map((scenario, index) => (
                  <Line
                    key={scenario.scenarioId}
                    type="monotone"
                    dataKey={`scenario${scenario.scenarioId}`}
                    stroke={colors[index]}
                    strokeWidth={2}
                    name={scenarioNames[index]}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Nombre d'Employés par Scénario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={employeesComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                {data.scenarios.map((scenario, index) => (
                  <Line
                    key={scenario.scenarioId}
                    type="monotone"
                    dataKey={`scenario${scenario.scenarioId}`}
                    stroke={colors[index]}
                    strokeWidth={2}
                    name={scenarioNames[index]}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Nombre de Retraités par Scénario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={retireesComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                {data.scenarios.map((scenario, index) => (
                  <Line
                    key={scenario.scenarioId}
                    type="monotone"
                    dataKey={`scenario${scenario.scenarioId}`}
                    stroke={colors[index]}
                    strokeWidth={2}
                    name={scenarioNames[index]}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Intervalles de Confiance - Réserve (95%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={confidenceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}M`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                {data.scenarios.map((scenario, index) => (
                  <Bar
                    key={scenario.scenarioId}
                    dataKey={`scenario${scenario.scenarioId}_mean`}
                    fill={colors[index]}
                    name={scenarioNames[index]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Analyse Comparative des Scénarios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.scenarios.map((scenario, index) => {
                const lastYear = scenario.yearlyData[scenario.yearlyData.length - 1];
                const firstYear = scenario.yearlyData[0];
                const reserveChange = lastYear.reserve - firstYear.reserve;
                
                return (
                  <div key={scenario.scenarioId} className="p-4 border rounded-lg">
                    <h4 className="font-medium text-sm mb-2" style={{ color: colors[index] }}>
                      {scenarioNames[index]}
                    </h4>
                    <div className="space-y-1 text-xs">
                      <div>Réserve 2035: {formatCurrency(lastYear.reserve)}</div>
                      <div>Variation: {formatCurrency(reserveChange)}</div>
                      <div>Employés: {lastYear.totalEmployees.toLocaleString()}</div>
                      <div>Retraités: {lastYear.totalRetirees.toLocaleString()}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Observations Clés:</h4>
              <ul className="text-sm space-y-1">
                <li>• Le scénario 1 (retraite à 63 ans) montre une dégradation rapide de la réserve</li>
                <li>• Le scénario 2 (retraite à 65 ans) améliore la situation mais reste préoccupant</li>
                <li>• Le scénario 3 (+ augmentation cotisations) stabilise mieux le système</li>
                <li>• Le scénario 4 (+ réduction pensions) offre la meilleure viabilité à long terme</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComparisonCharts;
