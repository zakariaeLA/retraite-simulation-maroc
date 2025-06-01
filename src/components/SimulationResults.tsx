import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SimulationData } from "@/types/simulation";
import { calculateConfidenceInterval } from "@/utils/statistics";

interface SimulationResultsProps {
  data: SimulationData | null;
  isLoading: boolean;
}

const LINES_PER_PAGE = 40;
const SimulationResults: React.FC<SimulationResultsProps> = ({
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
              <p className="mt-4 text-gray-600">Simulation en cours...</p>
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
              Aucune simulation disponible
            </h3>
            <p className="text-gray-600 mt-2">
              Configurez et lancez une simulation pour voir les résultats.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const years = [
    2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035,
  ];
  const keyYears = [2025, 2030, 2035];
  const isSingleSimulation = data.multipleSimulations.length === 1;

  // Tableau pour simulation unique - 7 indicateurs pour toutes les années
  const renderSingleSimulationTable = () => (
    <Card>
      <CardHeader>
        <CardTitle>
          Évolution des 7 Indicateurs - Simulation Unique (2025-2035)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Année</TableHead>
                <TableHead className="text-right">TotEmp</TableHead>
                <TableHead className="text-right">TotRet</TableHead>
                <TableHead className="text-right">NouvRec</TableHead>
                <TableHead className="text-right">NouvRet</TableHead>
                <TableHead className="text-right">TotCotis (M DH)</TableHead>
                <TableHead className="text-right">TotPens (M DH)</TableHead>
                <TableHead className="text-right">Réserve (M DH)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.multipleSimulations[0].map((yearData, index) => (
                <TableRow
                  key={yearData.year}
                  className={
                    keyYears.includes(yearData.year) ? "bg-blue-50" : ""
                  }
                >
                  <TableCell className="font-medium">{yearData.year}</TableCell>
                  <TableCell className="text-right">
                    {yearData.totalEmployees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.totalRetirees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.newRecruits.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.newRetirees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.totalContributions.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.totalPensions.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {yearData.reserve.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );

  // Tableau détaillé pour une année spécifique avec toutes les simulations

  const renderDetailedYearTable = (year: number) => {
    const [currentPage, setCurrentPage] = useState(0);
    const yearIndex = year - 2025;

    const totalSimulations = data.multipleSimulations.length;
    const totalPages = Math.ceil(totalSimulations / LINES_PER_PAGE);

    const start = currentPage * LINES_PER_PAGE;
    const end = start + LINES_PER_PAGE;
    const currentSimulations = data.multipleSimulations.slice(start, end);

    return (
      <Card key={year}>
        <CardHeader>
          <CardTitle>
            Résultats Détaillés - Année {year} ({totalSimulations} simulations)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Simulation</TableHead>
                  <TableHead className="text-right">TotEmp</TableHead>
                  <TableHead className="text-right">TotRet</TableHead>
                  <TableHead className="text-right">NouvRec</TableHead>
                  <TableHead className="text-right">NouvRet</TableHead>
                  <TableHead className="text-right">TotCotis (M DH)</TableHead>
                  <TableHead className="text-right">TotPens (M DH)</TableHead>
                  <TableHead className="text-right">Réserve (M DH)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentSimulations.map((simulation, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      Simulation {start + index + 1}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].totalEmployees.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].totalRetirees.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].newRecruits.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].newRetirees.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[
                        yearIndex
                      ].totalContributions.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].totalPensions.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {simulation[yearIndex].reserve.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-blue-50 font-semibold">
                  <TableCell>Moyenne</TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].totalEmployees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].totalRetirees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].newRecruits.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].newRetirees.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[
                      yearIndex
                    ].totalContributions.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].totalPensions.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {data.results[yearIndex].reserve.toLocaleString()}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center mt-4 flex-wrap gap-2">
            <button
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Précédent
            </button>

            <div className="flex items-center gap-2">
              <span>Page</span>
              <select
                value={currentPage}
                onChange={(e) => setCurrentPage(Number(e.target.value))}
                className="border rounded px-2 py-1"
              >
                {Array.from({ length: totalPages }, (_, i) => (
                  <option key={i} value={i}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <span>sur {totalPages}</span>
            </div>

            <button
              disabled={currentPage >= totalPages - 1}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Tableau de la réserve pour toutes les années et toutes les simulations

  const renderReserveTable = () => {
    const [currentPage, setCurrentPage] = useState(0);

    const totalSimulations = data.multipleSimulations.length;
    const totalPages = Math.ceil(totalSimulations / LINES_PER_PAGE);

    const start = currentPage * LINES_PER_PAGE;
    const end = start + LINES_PER_PAGE;
    const currentSimulations = data.multipleSimulations.slice(start, end);

    return (
      <Card>
        <CardHeader>
          <CardTitle>
            Réserve de la Caisse (2025-2035) - {totalSimulations} Simulations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Simulation</TableHead>
                  {years.map((year) => (
                    <TableHead key={year} className="text-right">
                      {year}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentSimulations.map((simulation, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      Sim {start + index + 1}
                    </TableCell>
                    {simulation.map((yearData, yearIndex) => (
                      <TableCell key={yearIndex} className="text-right">
                        {yearData.reserve.toLocaleString()}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                <TableRow className="bg-blue-50 font-semibold">
                  <TableCell>Moyenne</TableCell>
                  {data.results.map((yearData, yearIndex) => (
                    <TableCell key={yearIndex} className="text-right">
                      {yearData.reserve.toLocaleString()}
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center mt-4 flex-wrap gap-2">
            <button
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Précédent
            </button>

            <div className="flex items-center gap-2">
              <span>Page</span>
              <select
                value={currentPage}
                onChange={(e) => setCurrentPage(Number(e.target.value))}
                className="border rounded px-2 py-1"
              >
                {Array.from({ length: totalPages }, (_, i) => (
                  <option key={i} value={i}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <span>sur {totalPages}</span>
            </div>

            <button
              disabled={currentPage >= totalPages - 1}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Tableau des intervalles de confiance avec la colonne d'écart
  const renderConfidenceIntervalsTable = () => (
    <Card>
      <CardHeader>
        <CardTitle>
          Intervalles de Confiance 95% - Réserve de la Caisse (Années Clés)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {keyYears.map((year) => {
            const yearIndex = year - 2025;
            const reserves = data.multipleSimulations.map(
              (sim) => sim[yearIndex].reserve
            );
            const ci = calculateConfidenceInterval(reserves, 0.95);
            const ecart = ci.upper - ci.lower;

            return (
              <div key={year}>
                <h4 className="font-semibold mb-3 text-lg">Année {year}</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Moyenne (M DH)</TableHead>
                      <TableHead className="text-right">
                        Borne Inf. (M DH)
                      </TableHead>
                      <TableHead className="text-right">
                        Borne Sup. (M DH)
                      </TableHead>
                      <TableHead className="text-right">Écart (M DH)</TableHead>
                      <TableHead className="text-right">Intervalle</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-semibold text-blue-600">
                        {ci.mean.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right">
                        {ci.lower.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right">
                        {ci.upper.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {ecart.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        [{ci.lower.toFixed(1)}, {ci.upper.toFixed(1)}]
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <Card>
        <CardHeader>
          <CardTitle>{data.scenario.name} - Résultats de Simulation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            {isSingleSimulation
              ? "Résultats basés sur une simulation unique."
              : `Résultats basés sur ${data.multipleSimulations.length} simulations.`}
          </p>
        </CardContent>
      </Card>

      {isSingleSimulation ? (
        /* Affichage pour simulation unique */
        renderSingleSimulationTable()
      ) : (
        /* Affichage pour simulations multiples */
        <>
          {/* 1. Tableaux détaillés pour les années clés */}
          {keyYears.map((year) => renderDetailedYearTable(year))}

          {/* 2. Tableau de la réserve sur toutes les années */}
          {renderReserveTable()}

          {/* 3. Intervalles de confiance avec écart */}
          {renderConfidenceIntervalsTable()}
        </>
      )}
    </div>
  );
};

export default SimulationResults;
