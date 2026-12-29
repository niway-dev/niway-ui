import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  chartAxisProps,
  chartCursorProps,
  chartGridProps,
  chartMarkProps,
  type ChartConfig,
} from "@/components/ui/chart";

const visits = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 264, mobile: 140 },
];

const config: ChartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
};

export default function ChartDemo() {
  return (
    <ChartContainer config={config}>
      <BarChart data={visits} title="Visits per month, January to June">
        <CartesianGrid vertical={false} {...chartGridProps} />
        <XAxis dataKey="month" {...chartAxisProps} />
        <YAxis width={40} {...chartAxisProps} />
        <ChartTooltip content={<ChartTooltipContent />} cursor={chartCursorProps} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} {...chartMarkProps} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} {...chartMarkProps} />
      </BarChart>
    </ChartContainer>
  );
}
