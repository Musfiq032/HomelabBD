"use client";

const generateColors = (count: number): string[] => {
  const baseColors = [
    "#3b82f6", // Blue
    "#ef4444", // Red
    "#f59e0b", // Yellow
    "#10b981", // Green
    "#6366f1", // Purple
  ];

  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    const baseColor = baseColors[i % baseColors.length]; // Cycle through base colors
    const shadeAdjustment = Math.min(20, Math.floor((i / baseColors.length) * 10)); // Generate shades with a max adjustment
    const colorWithShade = shadeColor(baseColor, shadeAdjustment); // Apply shade variation
    colors.push(colorWithShade);
  }

  return colors;
};

// Function to adjust color brightness (ensure not too light)
const shadeColor = (color: string, percent: number): string => {
  const num = parseInt(color.slice(1), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));

  return `#${(
    (1 << 24) + // Add leading zeroes
    (R << 16) +
    (G << 8) +
    B
  )
    .toString(16)
    .slice(1)}`;
};



import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function Chart({ employeesByDepartments }: { employeesByDepartments: any[] }) {
  const departmentsArray = employeesByDepartments.map((item: any) => item?.department)
  const totalEmployeesArray = employeesByDepartments.map((item: any) => item?.totalEmployees)
  const data = {
    labels: departmentsArray,
    datasets: [
      {
        label: "Employees",
        data: totalEmployeesArray,
        backgroundColor: generateColors(departmentsArray.length),
      },
    ],
  };

  const options: any = {
    responsive: true,
    plugins: {
      legend: { display: true, position: "top" },
      title: { display: true, text: "Department Distribution" },
    },
  };

  return <Bar data={data} options={options} />;
}
