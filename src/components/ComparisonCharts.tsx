import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Area,
  AreaChart,
  Cell,
} from "recharts";
import { SimulationData } from "@/types/simulation";
import PieCarousel from "./ui/pieCarousel";

interface ComparisonChartsProps {
  data: SimulationData | null;
  isLoading: boolean;
}

const ComparisonCharts: React.FC<ComparisonChartsProps> = ({
  data,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Génération des graphiques...</p>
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
            <h3 className="text-lg font-semibold text-gray-900">
              Aucune donnée à afficher
            </h3>
            <p className="text-gray-600 mt-2">
              Lancez une simulation pour voir les graphiques de comparaison.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Préparer les données pour les graphiques
  const chartData = data.results.map((year) => ({
    year: year.year.toString(),
    reserve: year.reserve,
    employees: year.totalEmployees,
    retirees: year.totalRetirees,
    contributions: Math.round(year.totalContributions / 1000000), // En millions
    pensions: Math.round(year.totalPensions / 1000000), // En millions
    newRecruits: year.newRecruits,
    newRetirees: year.newRetirees,
    balance: Math.round(
      (year.totalContributions - year.totalPensions) / 1000000
    ),
  }));

  // Données pour la variabilité (quelques simulations individuelles)
  const variabilityData = data.results.map((_, yearIndex) => {
    const yearReserves = data.multipleSimulations.map(
      (sim) => sim[yearIndex].reserve
    ); // <-- plus de slice(0, 10)
    const mean = Math.round(
      yearReserves.reduce((a, b) => a + b, 0) / yearReserves.length
    );
    return {
      year: (2025 + yearIndex).toString(),
      min: Math.min(...yearReserves),
      max: Math.max(...yearReserves),
      mean: mean,
    };
  });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <CardTitle>Analyse Graphique - {data.scenario.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Visualisation des résultats moyens sur{" "}
            {data.multipleSimulations.length} simulations pour la période
            2025-2035
          </p>
        </CardContent>
      </Card>

      {/* Évolution de la réserve */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution de la Réserve Moyenne (2025-2035)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{
                  value: "Réserve (M DH)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                formatter={(value: any) => [`${value} M DH`, "Réserve moyenne"]}
                labelFormatter={(label) => `Année ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="reserve"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ r: 4 }}
                name="Réserve moyenne"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Population active vs retraités */}
      <PieCarousel data={data} />
      {/* Graphique de l'évolution de la population */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution de la Population</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{
                  value: "Nombre de personnes",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                formatter={(value: any) => [value.toLocaleString(), ""]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="employees"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Employés actifs"
              />
              <Line
                type="monotone"
                dataKey="retirees"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Retraités"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cotisations vs Pensions */}
      <Card>
        <CardHeader>
          <CardTitle>Cotisations vs Pensions</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{
                  value: "Montant (M DH)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip formatter={(value: any) => [`${value} M DH`, ""]} />
              <Legend />
              <Bar dataKey="contributions" fill="#3B82F6" name="Cotisations" />
              <Bar dataKey="pensions" fill="#EF4444" name="Pensions" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Balance annuelle */}
      <Card>
        <CardHeader>
          <CardTitle>Balance Annuelle (Cotisations - Pensions)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{
                  value: "Balance (M DH)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                formatter={(value: any) => [`${value} M DH`, "Balance"]}
                labelFormatter={(label) => `Année ${label}`}
              />
              <Bar dataKey="balance" name="Balance annuelle">
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.balance >= 0 ? "#10B981" : "#EF4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Flux entrants vs sortants */}
      <Card>
        <CardHeader>
          <CardTitle>
            Flux de Personnel (Nouveaux Recrutés vs Nouveaux Retraités)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{
                  value: "Nombre de personnes",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                formatter={(value: any) => [value.toLocaleString(), ""]}
              />
              <Legend />
              <Bar
                dataKey="newRecruits"
                fill="#8B5CF6"
                name="Nouveaux Recrutés"
              />
              <Bar
                dataKey="newRetirees"
                fill="#F97316"
                name="Nouveaux Retraités"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComparisonCharts;
