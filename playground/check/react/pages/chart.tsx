// Chart。色は変更前の CSS にもある --hs-color-* を渡す
import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Chart } from "@/components/ui/chart";

const data = [
  { name: "Mon", a: 162, b: 170 },
  { name: "Tue", a: 178, b: 175 },
  { name: "Wed", a: 169, b: 180 },
  { name: "Thu", a: 184, b: 185 },
];
const tick = { fill: "var(--hs-color-fg-muted)", fontSize: 12 };
const color = (name: string) => `var(--hs-color-${name}-solid)`;
const colors = ["success", "info", "warning", "danger"].map(color);
const still = { isAnimationActive: false };
const axes = [
  <CartesianGrid key="g" stroke="var(--hs-color-border)" vertical={false} />,
  <XAxis key="x" dataKey="name" tick={tick} />,
  <YAxis key="y" tick={tick} />,
  <Chart.Tooltip key="t" {...still} defaultIndex={1} />,
];

const cases: Record<string, ReactNode> = {
  area: (
    <Chart.Container aspect={16 / 6}>
      <AreaChart data={data}>
        {axes}
        <Area {...still} dataKey="a" name="A" stroke={colors[0]} fill={colors[0]} fillOpacity={0.15} />
      </AreaChart>
    </Chart.Container>
  ),
  line: (
    <Chart.Container aspect={16 / 6}>
      <LineChart data={data}>
        {axes}
        <Line {...still} dataKey="a" name="A" stroke={colors[0]} />
        <Line {...still} dataKey="b" name="B" stroke={colors[1]} />
      </LineChart>
    </Chart.Container>
  ),
  bar: (
    <Chart.Container aspect={16 / 6}>
      <BarChart data={data}>
        {axes}
        <Bar {...still} dataKey="a" name="A" fill={colors[1]} />
      </BarChart>
    </Chart.Container>
  ),
  pie: (
    <Chart.Container aspect={1} className="max-w-sm" style={{ width: 300 }}>
      <PieChart>
        <Pie {...still} data={data} dataKey="a" nameKey="name" innerRadius="55%" stroke="var(--hs-color-surface)">
          {data.map((d, i) => (
            <Cell key={d.name} fill={colors[i]} />
          ))}
        </Pie>
        <Chart.Tooltip {...still} defaultIndex={1} />
      </PieChart>
    </Chart.Container>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
