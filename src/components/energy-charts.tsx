import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ENERGY_ROWS } from "@/lib/curriculum";

const TICK = { fill: "var(--color-muted-foreground)", fontSize: 12 };

function ChartTip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: unknown;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md bg-popover px-3 py-2 text-sm shadow-border-hover">
      <p className="text-muted-foreground">{String(label ?? "")}</p>
      <p className="font-mono tabular-nums">
        {String(payload[0]?.value ?? "")} {unit}
      </p>
    </div>
  );
}

function ChartFrame({
  title,
  unit,
  dataKey,
}: {
  title: string;
  unit: string;
  dataKey: "co2" | "capacity" | "deaths";
}) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-border">
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="mb-4 text-xs text-muted-foreground">{unit}</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={ENERGY_ROWS} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
            <YAxis tick={TICK} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              cursor={{ fill: "var(--color-accent)" }}
              content={(p) => (
                <ChartTip active={p.active} payload={p.payload} label={p.label} unit={unit} />
              )}
            />
            <Bar dataKey={dataKey} fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function EnergyCharts() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) {
    return <div className="h-64 rounded-xl bg-card shadow-border" aria-hidden="true" />;
  }
  return (
    <div className="grid gap-6">
      <ChartFrame title="Lifecycle carbon" unit="g CO₂eq / kWh, IPCC medians" dataKey="co2" />
      <ChartFrame title="Capacity factor" unit="% of nameplate, typical" dataKey="capacity" />
      <ChartFrame
        title="Deaths per terawatt-hour"
        unit="accidents + air pollution, Our World in Data"
        dataKey="deaths"
      />
    </div>
  );
}
