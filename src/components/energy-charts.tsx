import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Atom,
  ChevronDown,
  Flame,
  Mountain,
  Sun,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { ENERGY_ROWS, type EnergyRow } from "@/lib/curriculum";

const icons: Record<string, LucideIcon> = {
  nuclear: Atom,
  wind: Wind,
  solar: Sun,
  hydro: Waves,
  gas: Flame,
  coal: Mountain,
};

const metrics = [
  {
    id: "co2",
    name: "Lifecycle emissions",
    short: "CO₂eq",
    unit: "g CO₂eq / kWh",
    max: Math.max(...ENERGY_ROWS.map((row) => row.co2)),
  },
  { id: "capacity", name: "Capacity factor", short: "Capacity", unit: "%", max: 100 },
  {
    id: "deaths",
    name: "Deaths",
    short: "Deaths",
    unit: "per TWh",
    max: Math.max(...ENERGY_ROWS.map((row) => row.deaths)),
  },
] as const;

type Metric = (typeof metrics)[number]["id"];
type Column = Metric | "name";
type Sort = { key: Column; order: "ascending" | "descending" };

const nuclear = ENERGY_ROWS.find(({ id }) => id === "nuclear")!;
const others = ENERGY_ROWS.filter((row) => row !== nuclear);
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });

function difference(metric: Metric, other: EnergyRow) {
  const gap = nuclear[metric] - other[metric];
  if (!gap) return "The same";
  const direction = gap > 0 ? "higher" : "lower";
  const amount = Math.abs(gap);
  return metric === "capacity"
    ? `${number.format(amount)} percentage points ${direction}`
    : `${number.format((100 * amount) / other[metric])}% ${direction}`;
}

export function EnergyCharts() {
  const [sort, setSort] = useState<Sort>();
  const [other, setOther] = useState(() => others.find((row) => row.id === "coal") ?? others[0]);

  const rows = [...ENERGY_ROWS];
  if (sort) {
    const { key, order } = sort;
    rows.sort((a, b) => {
      const delta = key === "name" ? a.name.localeCompare(b.name, "en") : a[key] - b[key];
      return order === "ascending" ? delta : -delta;
    });
  }

  function heading(metric?: (typeof metrics)[number]) {
    const key = metric?.id ?? "name";
    const name = metric?.name ?? "Source";
    const order = sort?.key === key ? sort.order : undefined;
    const Icon = order === "ascending" ? ArrowUp : order === "descending" ? ArrowDown : ArrowUpDown;
    return (
      <th key={key} scope="col" aria-sort={order}>
        <button
          type="button"
          aria-label={name}
          onClick={() =>
            setSort({ key, order: order === "ascending" ? "descending" : "ascending" })
          }
        >
          <span className="full-measure">{name}</span>
          <span className="short-measure">{metric?.short ?? name}</span>
          <Icon size={15} aria-hidden />
          {metric && (
            <span className="measure-unit">
              <span className="full-measure">{metric.unit}</span>
              <span className="short-measure">{key === "co2" ? "g / kWh" : metric.unit}</span>
            </span>
          )}
        </button>
      </th>
    );
  }

  return (
    <div className="energy-panel">
      <table className="energy-chart">
        <caption className="sr-only">
          Select a column heading to sort the energy sources. Each column has its own scale.
          Emissions are in grams of CO₂ equivalent per kilowatt-hour. Capacity factors are
          percentages. Deaths are per terawatt-hour.
        </caption>
        <thead>
          <tr>
            {heading()}
            {metrics.map(heading)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const Icon = icons[row.id];
            return (
              <tr
                key={row.id}
                className={
                  row === nuclear ? "source-nuclear" : row === other ? "source-selected" : undefined
                }
              >
                <th scope="row">
                  <span>
                    {Icon && <Icon size={20} strokeWidth={1.75} aria-hidden />}
                    {row.name}
                  </span>
                </th>
                {metrics.map(({ id, max, unit, name }) => (
                  <td key={id} title={`${row.name} · ${name} · ${row[id]} ${unit}`}>
                    <div className="measure">
                      <div className="bar-track" aria-hidden>
                        <div style={{ width: `${(row[id] / max) * 100}%` }} />
                      </div>
                      <span>
                        {row[id]}
                        {id === "capacity" && "%"}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="source-comparison">
        <label>
          Nuclear vs.
          <span>
            <select
              aria-label="Compare nuclear with"
              value={other.id}
              onChange={(event) => setOther(others.find((row) => row.id === event.target.value)!)}
            >
              {others.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden />
          </span>
        </label>
        <dl aria-live="polite" aria-atomic="true">
          {metrics.map(({ id, name }) => (
            <div key={id}>
              <dt>{id === "deaths" ? "Deaths per TWh" : name}</dt>
              <dd>{difference(id, other)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
