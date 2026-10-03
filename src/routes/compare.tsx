import { createFileRoute } from "@tanstack/react-router";
import { EnergyCharts } from "@/components/energy-charts";
import { ENERGY_ROWS } from "@/lib/curriculum";

export const Route = createFileRoute("/compare")({ component: ComparePage });

function ComparePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Context
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Energy compared</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Lifecycle carbon from IPCC medians. Capacity factors are typical fleet values, not a
        promise for a new build. Deaths per TWh fold in accidents and air pollution (Our World in
        Data). None of this settles cost or politics.
      </p>

      <div className="mt-10 overflow-x-auto rounded-xl bg-card shadow-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">g CO₂eq/kWh</th>
              <th className="px-4 py-3 font-medium">Capacity factor</th>
              <th className="px-4 py-3 font-medium">Deaths / TWh</th>
            </tr>
          </thead>
          <tbody>
            {ENERGY_ROWS.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">{row.name}</td>
                <td className="px-4 py-3 font-mono tabular-nums">{row.co2}</td>
                <td className="px-4 py-3 font-mono tabular-nums">{row.capacity}%</td>
                <td className="px-4 py-3 font-mono tabular-nums">{row.deaths}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8">
        <EnergyCharts />
      </div>
    </main>
  );
}
