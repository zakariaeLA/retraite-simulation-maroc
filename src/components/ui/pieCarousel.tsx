import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { SimulationData } from "@/types/simulation";
import { Button } from "@/components/ui/button";

const COLORS = ["#10B981", "#F59E0B"];

interface PieCarouselProps {
  data: SimulationData;
}

const PieCarousel: React.FC<PieCarouselProps> = ({ data }) => {
  const years = data.results.map((r) => r.year);
  const [yearIndex, setYearIndex] = useState(0);


  // Préparer les données pour chaque année
  const getPieData = (index: number) => {
    // Si plusieurs simulations, prendre la moyenne
    const isMultiple = data.multipleSimulations.length > 1;
    let totalEmployees = 0;
    let totalRetirees = 0;
    if (isMultiple) {
      totalEmployees = Math.round(
        data.multipleSimulations.reduce(
          (sum, sim) => sum + sim[index].totalEmployees,
          0
        ) / data.multipleSimulations.length
      );
      totalRetirees = Math.round(
        data.multipleSimulations.reduce(
          (sum, sim) => sum + sim[index].totalRetirees,
          0
        ) / data.multipleSimulations.length
      );
    } else {
      totalEmployees = data.results[index].totalEmployees;
      totalRetirees = data.results[index].totalRetirees;
    }
    return [
      { name: "Employés", value: totalEmployees },
      { name: "Retraités", value: totalRetirees },
    ];
  };

  const pieData = getPieData(yearIndex);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Répartition Employés / Retraités - {years[yearIndex]}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <ResponsiveContainer width={600} height={320}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(1)}%`
                }
              >
                {pieData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={COLORS[idx % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: any, name: string) => [
                  value.toLocaleString(),
                  name,
                ]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setYearIndex((i) => Math.max(i - 1, 0))}
              disabled={yearIndex === 0}
            >
              Précédent
            </Button>
            <span className="font-semibold">{years[yearIndex]}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setYearIndex((i) => Math.min(i + 1, years.length - 1))
              }
              disabled={yearIndex === years.length - 1}
            >
              Suivant
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PieCarousel;
