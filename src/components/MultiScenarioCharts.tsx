
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, Area, AreaChart } from 'recharts';
import { SimulationData } from '@/types/simulation';

interface MultiScenarioChartsProps {
  data: SimulationData[] | null;
  isLoading: boolean;
}

const MultiScenarioCharts: React.FC<MultiScenarioChartsProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Génération des graphiques comparatifs...</p>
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
            <h3 className="text-lg font-semibold text-gray-900">Aucune donnée disponible</h3>
            <p className="text-gray-600 mt-2">
              Lancez une simulation multi-scénarios pour voir les graphiques comparatifs.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Préparer les données pour les graphiques croisés
  const chartData = data[0].results.map((_, yearIndex) => {
    const year = 2025 + yearIndex;
    const dataPoint: any = { year: year.toString() };
    
    data.forEach((scenario, scenarioIndex) => {
      const yearData = scenario.results[yearIndex];
      if (yearData) {
        dataPoint[`reserve_s${scenarioIndex + 1}`] = yearData.reserve;
        dataPoint[`employees_s${scenarioIndex + 1}`] = yearData.totalEmployees;
        dataPoint[`retirees_s${scenarioIndex + 1}`] = yearData.totalRetirees;
        dataPoint[`contributions_s${scenarioIndex + 1}`] = Math.round(yearData.totalContributions / 1000000);
        dataPoint[`pensions_s${scenarioIndex + 1}`] = Math.round(yearData.totalPensions / 1000000);
        dataPoint[`balance_s${scenarioIndex + 1}`] = Math.round((yearData.totalContributions - yearData.totalPensions) / 1000000);
      }
    });
    
    return dataPoint;
  });

  console.log('Chart data prepared:', chartData);
  console.log('Data length:', data.length);
  console.log('Sample data point:', chartData[0]);
  console.log('hnaa:   ',chartData.map(d => [d.employees_s1, d.employees_s2, d.employees_s3, d.employees_s4]));

  const scenarioColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
  const scenarioNames = ['Scénario 1', 'Scénario 2', 'Scénario 3', 'Scénario 4'];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <CardTitle>Graphiques Comparatifs - Multi-Scénarios</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Visualisation comparative des 4 scénarios de réforme du système de retraite.
          </p>
          <div className="mt-4 text-sm text-gray-500">
            {data.length} scénarios simulés • {chartData.length} années • {data[0]?.multipleSimulations?.length || 0} simulations par scénario
          </div>
        </CardContent>
      </Card>

      {/* Comparaison de l'évolution de la réserve */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution Comparative de la Réserve - 4 Scénarios</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Réserve (M DH)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: any) => [`${value} M DH`, '']} />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Line 
                  key={index}
                  type="monotone" 
                  dataKey={`reserve_s${index + 1}`}
                  stroke={scenarioColors[index]} 
                  strokeWidth={3} 
                  dot={{ r: 4 }}
                  name={name}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparaison employés vs retraités */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution Comparative - Employés Actifs</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Nombre d\'employés', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: any, name: string) => [
                  typeof value === 'number' ? value.toLocaleString() : value, 
                  name
                ]} 
              />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Line 
                  key={`employees-${index}`}
                  type="monotone" 
                  dataKey={`employees_s${index + 1}`}
                  stroke={scenarioColors[index]} 
                  strokeWidth={2} 
                  dot={{ r: 3 }}
                  name={name}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparaison des retraités */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution Comparative - Nombre de Retraités</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Nombre de retraités', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: any, name: string) => [
                  typeof value === 'number' ? value.toLocaleString() : value, 
                  name
                ]} 
              />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Line 
                  key={`retirees-${index}`}
                  type="monotone" 
                  dataKey={`retirees_s${index + 1}`}
                  stroke={scenarioColors[index]} 
                  strokeWidth={2} 
                  dot={{ r: 3 }}
                  name={name}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparaison des cotisations */}
      <Card>
        <CardHeader>
          <CardTitle>Comparaison des Cotisations Annuelles</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Cotisations (M DH)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: any) => [`${value} M DH`, '']} />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Bar 
                  key={index}
                  dataKey={`contributions_s${index + 1}`}
                  fill={scenarioColors[index]}
                  name={name}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Comparaison des pensions */}
      <Card>
        <CardHeader>
          <CardTitle>Comparaison des Pensions Annuelles</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Pensions (M DH)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: any) => [`${value} M DH`, '']} />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Bar 
                  key={index}
                  dataKey={`pensions_s${index + 1}`}
                  fill={scenarioColors[index]}
                  name={name}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Balance comparative */}
      <Card>
        <CardHeader>
          <CardTitle>Comparaison des Balances Annuelles (Cotisations - Pensions)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Balance (M DH)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: any) => [`${value} M DH`, '']}
                labelFormatter={(label) => `Année ${label}`}
              />
              <Legend />
              {scenarioNames.map((name, index) => (
                <Line 
                  key={index}
                  type="monotone" 
                  dataKey={`balance_s${index + 1}`}
                  stroke={scenarioColors[index]} 
                  strokeWidth={3} 
                  dot={{ r: 4 }}
                  name={name}
                />
              ))}
              {/* Ligne de référence à 0 */}
              <Line 
                type="monotone" 
                dataKey={() => 0} 
                stroke="#666666" 
                strokeDasharray="5 5"
                dot={false}
                name="Équilibre"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Commentaires et interprétations */}
      <Card>
        <CardHeader>
          <CardTitle>Analyse et Interprétation des Résultats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-lg mb-2">🔍 Observations Principales :</h4>
              <ul className="space-y-2 text-sm list-disc list-inside">
                <li><strong>Scénario 1 (Base):</strong> Départ à 63 ans avec les paramètres actuels</li>
                <li><strong>Scénario 2:</strong> Report de l'âge à 65 ans améliore la viabilité</li>
                <li><strong>Scénario 3:</strong> Augmentation des cotisations renforce les recettes</li>
                <li><strong>Scénario 4:</strong> Combinaison âge + cotisations + réduction pensions</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-2">📊 Analyse Comparative :</h4>
              <ul className="space-y-2 text-sm list-disc list-inside">
                <li>L'évolution de la réserve montre l'impact des différentes mesures</li>
                <li>Les scénarios avec âge de départ plus élevé maintiennent mieux l'équilibre</li>
                <li>L'augmentation des cotisations améliore significativement les recettes</li>
                <li>La combinaison de mesures (Scénario 4) offre la meilleure stabilité</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-lg mb-2">💡 Recommandations :</h4>
              <ul className="space-y-2 text-sm list-disc list-inside">
                <li>Analyser en détail les intervalles de confiance pour évaluer les risques</li>
                <li>Considérer l'acceptabilité sociale des différentes mesures</li>
                <li>Évaluer l'impact économique des augmentations de cotisations</li>
                <li>Étudier la faisabilité du report de l'âge de départ en retraite</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiScenarioCharts;
