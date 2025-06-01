import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Play, Loader2, AlertTriangle } from 'lucide-react';
import { runSimulation, getScenarios } from '@/utils/simulationEngine';
import { SimulationConfig as Config, SimulationData } from '@/types/simulation';
import { useToast } from '@/hooks/use-toast';

interface SimulationConfigProps {
  onSimulationStart: () => void;
  onSimulationComplete: (data: SimulationData) => void;
  isSimulating: boolean;
}

const SimulationConfig: React.FC<SimulationConfigProps> = ({
  onSimulationStart,
  onSimulationComplete,
  isSimulating
}) => {
  const [config, setConfig] = useState<Config>({
    numSimulations: 40,
    seedX: 12345,
    seedY: 67890,
    seedZ: 54321,
    selectedScenario: 1
  });

  const [simulationType, setSimulationType] = useState<'single' | 'multiple'>('multiple');
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { toast } = useToast();
  const scenarios = getScenarios();

  const handleConfigChange = (field: keyof Config, value: number) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleScenarioChange = (scenarioId: string) => {
    setConfig(prev => ({
      ...prev,
      selectedScenario: parseInt(scenarioId)
    }));
  };

  const handleSimulationTypeChange = (type: 'single' | 'multiple') => {
    setSimulationType(type);
    if (type === 'single') {
      setConfig(prev => ({
        ...prev,
        numSimulations: 1
      }));
    } else {
      setConfig(prev => ({
        ...prev,
        numSimulations: 40
      }));
    }
  };

  const validateConfig = (): boolean => {
    // Validation du nombre de simulations
    if (simulationType === 'multiple' && config.numSimulations < 30) {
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

  const handleRunSimulation = async () => {
    // Validation avant de lancer la simulation
    if (!validateConfig()) {
      return;
    }

    try {
      onSimulationStart();
      const selectedScenario = scenarios.find(s => s.id === config.selectedScenario);
      const simulationText = simulationType === 'single' ? 'Simulation unique' : `${config.numSimulations} simulations`;
      toast({
        title: "Simulation démarrée",
        description: `${selectedScenario?.name} - ${simulationText} en cours...`,
      });

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const results = runSimulation(config);
      onSimulationComplete(results);
      
      toast({
        title: "Simulation terminée",
        description: "Les résultats sont maintenant disponibles dans l'onglet Résultats.",
      });
    } catch (error) {
      console.error('Erreur lors de la simulation:', error);
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de la simulation.",
        variant: "destructive"
      });
    }
  };

  const selectedScenario = scenarios.find(s => s.id === config.selectedScenario);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sélection du Scénario</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup 
            value={config.selectedScenario.toString()} 
            onValueChange={handleScenarioChange}
            className="space-y-4"
          >
            {scenarios.map(scenario => (
              <div key={scenario.id} className="flex items-start space-x-3 p-4 rounded-lg border border-gray-200 hover:bg-gray-50">
                <RadioGroupItem value={scenario.id.toString()} id={`scenario-${scenario.id}`} className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor={`scenario-${scenario.id}`} className="font-medium cursor-pointer">
                    {scenario.name}
                  </Label>
                  <div className="mt-2 text-sm text-gray-600">
                    <div>• Âge de retraite : {scenario.ageRetraite} ans</div>
                    <div>• Taux de cotisation : {scenario.taux.map(t => `${(t*100).toFixed(0)}%`).join(', ')}</div>
                    <div>• Coefficient pension : {scenario.coefficient}</div>
                  </div>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Type de Simulation</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup 
            value={simulationType} 
            onValueChange={handleSimulationTypeChange}
            className="space-y-4"
          >
            <div className="flex items-start space-x-3 p-4 rounded-lg border border-gray-200 hover:bg-gray-50">
              <RadioGroupItem value="single" id="single-sim" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="single-sim" className="font-medium cursor-pointer">
                  Simulation Unique
                </Label>
                <p className="text-sm text-gray-600 mt-1">
                  Une seule simulation pour analyser l'évolution des 7 indicateurs année par année
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-4 rounded-lg border border-gray-200 hover:bg-gray-50">
              <RadioGroupItem value="multiple" id="multiple-sim" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="multiple-sim" className="font-medium cursor-pointer">
                  Simulations Multiples (Monte Carlo)
                </Label>
                <p className="text-sm text-gray-600 mt-1">
                  Plusieurs simulations pour calculer moyennes et intervalles de confiance
                </p>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Paramètres de Simulation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {simulationType === 'multiple' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="numSimulations">Nombre de simulations (≥ 30)</Label>
                <Input
                  id="numSimulations"
                  type="number"
                  value={config.numSimulations}
                  onChange={(e) => handleConfigChange('numSimulations', parseInt(e.target.value))}
                  min="30"
                  max="100"
                  className={config.numSimulations < 30 ? "border-red-500" : ""}
                />
                {config.numSimulations < 30 && (
                  <p className="text-red-500 text-sm mt-1">Minimum 30 simulations requis</p>
                )}
              </div>
            </div>
          )}

          {simulationType === 'single' && (
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-green-800 font-medium">Simulation unique sélectionnée</p>
              <p className="text-green-700 text-sm mt-1">
                Les 7 indicateurs seront calculés pour chaque année de 2025 à 2035
              </p>
            </div>
          )}
          
          <Separator />
          
          <div>
            <h4 className="font-medium mb-3">Germes pour la fonction alea (1 - 30000)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="seedX">Germe IX</Label>
                <Input
                  id="seedX"
                  type="number"
                  value={config.seedX}
                  onChange={(e) => handleConfigChange('seedX', parseInt(e.target.value))}
                  min="1"
                  max="30000"
                  className={config.seedX <= 0 || config.seedX > 30000 ? "border-red-500" : ""}
                />
                {(config.seedX <= 0 || config.seedX > 30000) && (
                  <p className="text-red-500 text-sm mt-1">Doit être entre 1 et 30000</p>
                )}
              </div>
              <div>
                <Label htmlFor="seedY">Germe IY</Label>
                <Input
                  id="seedY"
                  type="number"
                  value={config.seedY}
                  onChange={(e) => handleConfigChange('seedY', parseInt(e.target.value))}
                  min="1"
                  max="30000"
                  className={config.seedY <= 0 || config.seedY > 30000 ? "border-red-500" : ""}
                />
                {(config.seedY <= 0 || config.seedY > 30000) && (
                  <p className="text-red-500 text-sm mt-1">Doit être entre 1 et 30000</p>
                )}
              </div>
              <div>
                <Label htmlFor="seedZ">Germe IZ</Label>
                <Input
                  id="seedZ"
                  type="number"
                  value={config.seedZ}
                  onChange={(e) => handleConfigChange('seedZ', parseInt(e.target.value))}
                  min="1"
                  max="30000"
                  className={config.seedZ <= 0 || config.seedZ > 30000 ? "border-red-500" : ""}
                />
                {(config.seedZ <= 0 || config.seedZ > 30000) && (
                  <p className="text-red-500 text-sm mt-1">Doit être entre 1 et 30000</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedScenario && (
        <Card>
          <CardHeader>
            <CardTitle>Scénario Sélectionné</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900">{selectedScenario.name}</h3>
              <div className="mt-2 space-y-1 text-sm text-blue-800">
                <div>• Âge de départ en retraite : <strong>{selectedScenario.ageRetraite} ans</strong></div>
                <div>• Taux de cotisation par tranche de salaire :</div>
                <div className="ml-4 grid grid-cols-2 gap-2 text-xs">
                  <div>&lt; 5.000 DH : {(selectedScenario.taux[0]*100).toFixed(0)}%</div>
                  <div>5.000-7.000 DH : {(selectedScenario.taux[1]*100).toFixed(0)}%</div>
                  <div>7.000-10.000 DH : {(selectedScenario.taux[2]*100).toFixed(0)}%</div>
                  <div>&gt; 10.000 DH : {(selectedScenario.taux[3]*100).toFixed(0)}%</div>
                </div>
                <div>• Coefficient de calcul des pensions : <strong>{selectedScenario.coefficient}%</strong></div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Button 
        onClick={handleRunSimulation}
        disabled={isSimulating}
        className="w-full py-6 text-lg"
        size="lg"
      >
        {isSimulating ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Simulation en cours...
          </>
        ) : (
          <>
            <Play className="w-5 h-5 mr-2" />
            {simulationType === 'single' 
              ? `Lancer la Simulation Unique (${selectedScenario?.name})`
              : `Lancer la Simulation (${selectedScenario?.name})`
            }
          </>
        )}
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
    </div>
  );
};

export default SimulationConfig;
