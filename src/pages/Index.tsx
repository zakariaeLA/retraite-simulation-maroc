import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Calculator, BarChart3, Settings, TrendingUp, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import SimulationConfig from '@/components/SimulationConfig';
import SimulationResults from '@/components/SimulationResults';
import ComparisonCharts from '@/components/ComparisonCharts';
import MultiScenarioSimulation from '@/components/MultiScenarioSimulation';
import MultiScenarioComparison from '@/components/MultiScenarioComparison';
import MultiScenarioCharts from '@/components/MultiScenarioCharts';
import { SimulationData } from '@/types/simulation';

const Index = () => {
  const [simulationData, setSimulationData] = useState<SimulationData | null>(null);
  const [multiScenarioData, setMultiScenarioData] = useState<SimulationData[] | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isMultiSimulating, setIsMultiSimulating] = useState(false);

  const handleSimulationComplete = (data: SimulationData) => {
    setSimulationData(data);
    setIsSimulating(false);
  };

  const handleSimulationStart = () => {
    setIsSimulating(true);
  };

  const handleMultiScenarioComplete = (data: SimulationData[]) => {
    setMultiScenarioData(data);
    setIsMultiSimulating(false);
  };

  const handleMultiScenarioStart = () => {
    setIsMultiSimulating(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto p-6">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simulation du Système de Retraite Marocain
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-6">
            Analyse de l'impact de la réforme du système de retraite sur une période de 11 ans (2025-2035)
          </p>
          
          <div className="flex justify-center">
            <Link to="/bonus-scenario">
              <Button variant="outline" className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700">
                <Star className="w-4 h-4" />
                Scénario Bonus - Système Avancé
              </Button>
            </Link>
          </div>
        </div>

        <Tabs defaultValue="config" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="config" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configuration
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Résultats
            </TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Graphiques
            </TabsTrigger>
            <TabsTrigger value="multi-config" className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Multi-Scénarios
            </TabsTrigger>
            <TabsTrigger value="multi-analysis" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analyse Comparative
            </TabsTrigger>
          </TabsList>

          <TabsContent value="config">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Configuration de la Simulation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimulationConfig 
                  onSimulationStart={handleSimulationStart}
                  onSimulationComplete={handleSimulationComplete}
                  isSimulating={isSimulating}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results">
            <SimulationResults 
              data={simulationData}
              isLoading={isSimulating}
            />
          </TabsContent>

          <TabsContent value="comparison">
            <ComparisonCharts 
              data={simulationData}
              isLoading={isSimulating}
            />
          </TabsContent>

          <TabsContent value="multi-config">
            <MultiScenarioSimulation
              onSimulationStart={handleMultiScenarioStart}
              onSimulationComplete={handleMultiScenarioComplete}
              isSimulating={isMultiSimulating}
            />
          </TabsContent>

          <TabsContent value="multi-analysis">
            <Tabs defaultValue="tables" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="tables">Tableaux Comparatifs</TabsTrigger>
                <TabsTrigger value="charts">Graphiques Croisés</TabsTrigger>
              </TabsList>
              
              <TabsContent value="tables">
                <MultiScenarioComparison
                  data={multiScenarioData}
                  isLoading={isMultiSimulating}
                />
              </TabsContent>
              
              <TabsContent value="charts">
                <MultiScenarioCharts
                  data={multiScenarioData}
                  isLoading={isMultiSimulating}
                />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
