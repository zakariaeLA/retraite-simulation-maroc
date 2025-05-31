
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Play, Loader2 } from 'lucide-react';
import { runSimulation } from '@/utils/simulationEngine';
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
    seedZ: 54321
  });

  const { toast } = useToast();

  const handleConfigChange = (field: keyof Config, value: number) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRunSimulation = async () => {
    try {
      onSimulationStart();
      toast({
        title: "Simulation démarrée",
        description: "La simulation est en cours d'exécution...",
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Paramètres de Simulation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="numSimulations">Nombre de simulations</Label>
              <Input
                id="numSimulations"
                type="number"
                value={config.numSimulations}
                onChange={(e) => handleConfigChange('numSimulations', parseInt(e.target.value))}
                min="1"
                max="100"
              />
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h4 className="font-medium mb-3">Germes pour la fonction alea</h4>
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
                />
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
                />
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
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scénarios à Simuler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <strong>Scénario 1:</strong> Départ en retraite à 63 ans (situation actuelle)
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <strong>Scénario 2:</strong> Départ en retraite à 65 ans
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <strong>Scénario 3:</strong> Départ à 65 ans + augmentation des cotisations
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <strong>Scénario 4:</strong> Départ à 65 ans + augmentation cotisations + réduction pensions
            </div>
          </div>
        </CardContent>
      </Card>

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
            Lancer la Simulation
          </>
        )}
      </Button>
    </div>
  );
};

export default SimulationConfig;
