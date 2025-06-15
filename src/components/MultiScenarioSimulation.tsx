import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Play, Settings, AlertTriangle } from 'lucide-react';
import { runSimulation } from '@/utils/simulationEngine';
import { SimulationData, SimulationConfig } from '@/types/simulation';
import { toast } from '@/components/ui/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface MultiScenarioSimulationProps {
  onSimulationComplete: (data: SimulationData[]) => void;
  isSimulating: boolean;
  onSimulationStart: () => void;
}

const MultiScenarioSimulation: React.FC<MultiScenarioSimulationProps> = ({
  onSimulationComplete,
  isSimulating,
  onSimulationStart
}) => {
  const [config, setConfig] = useState<Omit<SimulationConfig, 'selectedScenario'>>({
    numSimulations: 40,
    seedX: 610,
    seedY: 620,
    seedZ: 630
  });

  const [progress, setProgress] = useState(0);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const validateConfig = (): boolean => {
    // Validation du nombre de simulations
    if (config.numSimulations < 30) {
      setErrorMessage('Le nombre de simulations doit être supérieur ou égal à 30 pour les simulations multiples.');
      setShowErrorDialog(true);
      return false;
    }

    // Validation des germes
    if (config.seedX <= 0 || config.seedX > 30000) {
      setErrorMessage('Le germe IX doit être strictement supérieur à 0 et inférieur ou égal à 30000.');
      setShowErrorDialog(true);
      return false;
    }

    if (config.seedY <= 0 || config.seedY > 30000) {
      setErrorMessage('Le germe IY doit être strictement supérieur à 0 et inférieur ou égal à 30000.');
      setShowErrorDialog(true);
      return false;
    }

    if (config.seedZ <= 0 || config.seedZ > 30000) {
      setErrorMessage('Le germe IZ doit être strictement supérieur à 0 et inférieur ou égal à 30000.');
      setShowErrorDialog(true);
      return false;
    }

    return true;
  };

  const handleSimulation = async () => {
    // Validation avant de lancer la simulation
    if (!validateConfig()) {
      return;
    }

    onSimulationStart();
    setProgress(0);
    
    try {
      const results: SimulationData[] = [];
      
      // Simuler les 4 scénarios
      for (let scenarioId = 1; scenarioId <= 4; scenarioId++) {
        console.log(`Simulation du scénario ${scenarioId}...`);
        
        const scenarioConfig: SimulationConfig = {
          ...config,
          selectedScenario: scenarioId
        };
        
        const result = runSimulation(scenarioConfig);
        results.push(result);
        
        setProgress((scenarioId / 4) * 100);
      }
      
      onSimulationComplete(results);
      
      toast({
        title: "Simulation terminée",
        description: "Les 4 scénarios ont été simulés avec succès",
      });
      
    } catch (error) {
      console.error('Erreur lors de la simulation:', error);
      toast({
        title: "Erreur de simulation",
        description: "Une erreur est survenue lors de la simulation",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Simulation Multi-Scénarios
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="numSimulations">Nombre de simulations (≥ 30)</Label>
            <Input
              id="numSimulations"
              type="number"
              value={config.numSimulations}
              onChange={(e) => setConfig(prev => ({ ...prev, numSimulations: parseInt(e.target.value) || 40 }))}
              min="30"
              max="100"
              disabled={isSimulating}
              className={config.numSimulations < 30 ? "border-red-500" : ""}
            />
            {config.numSimulations < 30 && (
              <p className="text-red-500 text-sm mt-1">Minimum 30 simulations requis</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>Germes aléatoires (1 - 30000)</Label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="number"
                value={config.seedX}
                onChange={(e) => setConfig(prev => ({ ...prev, seedX: parseInt(e.target.value) || 610 }))}
                placeholder="Germe X"
                disabled={isSimulating}
                min="1"
                max="30000"
                className={config.seedX <= 0 || config.seedX > 30000 ? "border-red-500" : ""}
              />
              <Input
                type="number"
                value={config.seedY}
                onChange={(e) => setConfig(prev => ({ ...prev, seedY: parseInt(e.target.value) || 620 }))}
                placeholder="Germe Y"
                disabled={isSimulating}
                min="1"
                max="30000"
                className={config.seedY <= 0 || config.seedY > 30000 ? "border-red-500" : ""}
              />
              <Input
                type="number"
                value={config.seedZ}
                onChange={(e) => setConfig(prev => ({ ...prev, seedZ: parseInt(e.target.value) || 630 }))}
                placeholder="Germe Z"
                disabled={isSimulating}
                min="1"
                max="30000"
                className={config.seedZ <= 0 || config.seedZ > 30000 ? "border-red-500" : ""}
              />
            </div>
            {(config.seedX <= 0 || config.seedX > 30000 || 
              config.seedY <= 0 || config.seedY > 30000 || 
              config.seedZ <= 0 || config.seedZ > 30000) && (
              <p className="text-red-500 text-sm mt-1">Les germes doivent être entre 1 et 30000</p>
            )}
          </div>
        </div>

        {isSimulating && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Simulation en cours...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Scénarios à simuler :</h4>
          <ul className="space-y-1 text-sm">
            <li>• <strong>Scénario 1:</strong> Départ à 63 ans (taux actuels, coefficient 2%)</li>
            <li>• <strong>Scénario 2:</strong> Départ à 65 ans (taux actuels, coefficient 2%)</li>
            <li>• <strong>Scénario 3:</strong> Départ à 65 ans + augmentation cotisations</li>
            <li>• <strong>Scénario 4:</strong> Départ à 65 ans + cotisations + réduction pensions</li>
          </ul>
        </div>

        <Button 
          onClick={handleSimulation} 
          disabled={isSimulating}
          className="w-full"
          size="lg"
        >
          <Play className="w-4 h-4 mr-2" />
          {isSimulating ? 'Simulation en cours...' : 'Lancer la simulation des 4 scénarios'}
        </Button>

        {/* Dialog d'erreur de validation */}
        <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Erreur de Validation
              </AlertDialogTitle>
              <AlertDialogDescription>
                {errorMessage}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogAction onClick={() => setShowErrorDialog(false)}>
              Compris
            </AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default MultiScenarioSimulation;
