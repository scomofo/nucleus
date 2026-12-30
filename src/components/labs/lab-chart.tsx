import {
  Line,
  LineChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { remainingFraction, valley } from "@/lib/lab-models";

const plots = {
  atom: {
    points: Array.from({ length: 92 }, (_, i) => ({ x: i + 1, y: valley(i + 1) })),
    title: "Valley of stability",
    caption: "Protons (x) and neutrons (y)",
    note: "Light nuclei tend to have similar proton and neutron counts. Heavier nuclei need extra neutrons. This guide shows the trend only. An isotope close to the line can still be radioactive.",
    xTicks: [0, 20, 40, 60, 80, 92],
    yTicks: [0, 40, 80, 120, 160],
  },
  decay: {
    points: Array.from({ length: 121 }, (_, i) => ({
      x: i / 20,
      y: 100 * remainingFraction(i / 20),
    })),
    title: "Decay curve",
    caption: "Half-lives (x) and percent remaining (y)",
    note: "Each half-life halves the remaining population. After two half-lives a quarter remains, after three an eighth. The curve shows the expected fraction for a large sample.",
    xTicks: [0, 1, 2, 3, 4, 5, 6],
    yTicks: [0, 25, 50, 75, 100],
  },
};
const tick = { fill: "var(--color-muted-foreground)", fontSize: 12 };

export function LabChart({ plot, x, y }: { plot: keyof typeof plots; x: number; y: number }) {
  const { points, title, caption, note, xTicks, yTicks } = plots[plot];
  return (
    <section className="lab-chart">
      <div>
        <h3>{title}</h3>
        <p>{note}</p>
      </div>
      <figure>
        <figcaption>{caption}</figcaption>
        <ResponsiveContainer
          width="100%"
          height={164}
          minWidth={0}
          initialDimension={{ width: 440, height: 164 }}
        >
          <LineChart
            data={points}
            margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 4" />
            <XAxis
              type="number"
              dataKey="x"
              domain={[0, xTicks.at(-1)!]}
              ticks={xTicks}
              tick={tick}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="number"
              domain={[0, yTicks.at(-1)!]}
              ticks={yTicks}
              tick={tick}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Line
              dataKey="y"
              isAnimationActive={false}
              dot={false}
              stroke="var(--color-foreground)"
              strokeWidth={2}
            />
            <ReferenceDot
              x={x}
              y={y}
              r={7}
              fill="var(--color-primary)"
              stroke="var(--color-card)"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </figure>
    </section>
  );
}
