
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Download, TrendingUp, Users, DollarSign } from 'lucide-react';
import { SimulationData } from '@/types/simulation';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import { Button } from '@/components/ui/button';

interface SimulationResultsProps {
  data: SimulationData | null;
  isLoading: boolean;
}

const SimulationResults: React.FC<SimulationResultsProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-lg">Simulation en cours...</p>
            <p className="text-sm text-gray-500">Cela peut prendre quelques instants</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="text-center p-12">
          <p className="text-lg text-gray-500">Aucune simulation n'a été lancée</p>
          <p className="text-sm text-gray-400">Utilisez l'onglet Configuration pour démarrer une simulation</p>
        </CardContent>
      </Card>
    );
  }

  const handleExportData = () => {
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'simulation_results.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Résultats de la Simulation</h2>
        <Button onClick={handleExportData} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exporter les données
        </Button>
      </div>

      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Résumé</TabsTrigger>
          <TabsTrigger value="detailed">Détaillé</TabsTrigger>
          <TabsTrigger value="statistics">Statistiques</TabsTrigger>
          <TabsTrigger value="confidence">Intervalles</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {data.scenarios.map((scenario) => {
              const lastYear = scenario.yearlyData[scenario.yearlyData.length - 1];
              return (
                <Card key={scenario.scenarioId}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">
                      {scenario.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Réserve 2035:</span>
                        <Badge variant={lastYear.reserve > 0 ? "default" : "destructive"}>
                          {formatCurrency(lastYear.reserve)}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Employés:</span>
                        <span className="text-sm">{formatNumber(lastYear.totalEmployees)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Retraités:</span>
                        <span className="text-sm">{formatNumber(lastYear.totalRetirees)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Évolution de la Réserve par Scénario</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Année</TableHead>
                    {data.scenarios.map((scenario) => (
                      <TableHead key={scenario.scenarioId}>
                        {scenario.name}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[2025, 2027, 2030, 2032, 2035].map((year) => (
                    <TableRow key={year}>
                      <TableCell className="font-medium">{year}</TableCell>
                      {data.scenarios.map((scenario) => {
                        const yearData = scenario.yearlyData.find(d => d.year === year);
                        return (
                          <TableCell key={scenario.scenarioId}>
                            {yearData ? formatCurrency(yearData.reserve) : '-'}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="detailed">
          <div className="space-y-6">
            {data.scenarios.map((scenario) => (
              <Card key={scenario.scenarioId}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    {scenario.name} - Données Annuelles Détaillées
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Année</TableHead>
                        <TableHead>Employés</TableHead>
                        <TableHead>Retraités</TableHead>
                        <TableHead>Cotisations</TableHead>
                        <TableHead>Pensions</TableHead>
                        <TableHead>Réserve</TableHead>
                        <TableHead>Nouv. Ret.</TableHead>
                        <TableHead>Nouv. Rec.</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scenario.yearlyData.map((yearData) => (
                        <TableRow key={yearData.year}>
                          <TableCell className="font-medium">{yearData.year}</TableCell>
                          <TableCell>{formatNumber(yearData.totalEmployees)}</TableCell>
                          <TableCell>{formatNumber(yearData.totalRetirees)}</TableCell>
                          <TableCell>{formatCurrency(yearData.totalContributions)}</TableCell>
                          <TableCell>{formatCurrency(yearData.totalPensions)}</TableCell>
                          <TableCell>
                            <Badge variant={yearData.reserve > 0 ? "default" : "destructive"}>
                              {formatCurrency(yearData.reserve)}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatNumber(yearData.newRetirees)}</TableCell>
                          <TableCell>{formatNumber(yearData.newRecruits)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="statistics">
          <div className="space-y-6">
            {Object.entries(data.statistics).map(([scenarioId, stats]) => {
              const scenario = data.scenarios.find(s => s.scenarioId === parseInt(scenarioId));
              return (
                <Card key={scenarioId}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      {scenario?.name} - Moyennes (40 simulations)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Année</TableHead>
                          <TableHead>Employés Moy.</TableHead>
                          <TableHead>Retraités Moy.</TableHead>
                          <TableHead>Cotisations Moy.</TableHead>
                          <TableHead>Pensions Moy.</TableHead>
                          <TableHead>Réserve Moy.</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[2025, 2030, 2035].map((year) => {
                          const yearStats = stats.means.find(m => m.year === year);
                          return yearStats ? (
                            <TableRow key={year}>
                              <TableCell className="font-medium">{year}</TableCell>
                              <TableCell>{formatNumber(yearStats.totalEmployees)}</TableCell>
                              <TableCell>{formatNumber(yearStats.totalRetirees)}</TableCell>
                              <TableCell>{formatCurrency(yearStats.totalContributions)}</TableCell>
                              <TableCell>{formatCurrency(yearStats.totalPensions)}</TableCell>
                              <TableCell>
                                <Badge variant={yearStats.reserve > 0 ? "default" : "destructive"}>
                                  {formatCurrency(yearStats.reserve)}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ) : null;
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="confidence">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Intervalles de Confiance à 95% - Réserve de la Caisse
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scénario</TableHead>
                    <TableHead>Année</TableHead>
                    <TableHead>Borne Inférieure</TableHead>
                    <TableHead>Moyenne</TableHead>
                    <TableHead>Borne Supérieure</TableHead>
                    <TableHead>Largeur IC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(data.statistics).map(([scenarioId, stats]) => {
                    const scenario = data.scenarios.find(s => s.scenarioId === parseInt(scenarioId));
                    return stats.confidenceIntervals.map((ci) => (
                      <TableRow key={`${scenarioId}-${ci.year}`}>
                        <TableCell className="font-medium">{scenario?.name}</TableCell>
                        <TableCell>{ci.year}</TableCell>
                        <TableCell>{formatCurrency(ci.reserve.lower)}</TableCell>
                        <TableCell>
                          <Badge variant={ci.reserve.mean > 0 ? "default" : "destructive"}>
                            {formatCurrency(ci.reserve.mean)}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatCurrency(ci.reserve.upper)}</TableCell>
                        <TableCell>{formatCurrency(ci.reserve.upper - ci.reserve.lower)}</TableCell>
                      </TableRow>
                    ));
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SimulationResults;
