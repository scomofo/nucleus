import { memo, useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { elementAt } from "@/lib/curriculum";
import { cn } from "@/lib/utils";

function stableNeutrons(z: number) {
  if (z <= 20) return z;
  return Math.round(z + 0.015 * z * z);
}

function stability(z: number, n: number) {
  const target = stableNeutrons(z);
  const band = 2 + z / 18;
  const d = Math.abs(n - target);
  if (d <= band * 0.45) return "Likely stable or long-lived";
  if (d <= band) return "Possibly unstable — near the valley";
  return "Far from stability — would decay quickly";
}

const FEATURED: Record<string, string> = {
  "1-0": "Protium — ordinary hydrogen.",
  "1-1": "Deuterium — heavy hydrogen, fusion fuel.",
  "1-2": "Tritium — radioactive, 12-year half-life.",
  "6-6": "Carbon-12 — the mass standard.",
  "6-8": "Carbon-14 — cosmogenic dating isotope.",
  "26-30": "Iron-56 — near peak binding energy per nucleon.",
  "53-78": "Iodine-131 — 8-day medical and fission-product isotope.",
  "55-82": "Cesium-137 — 30-year fission product.",
  "92-143": "Uranium-235 — the fissile isotope in power reactors.",
  "92-146": "Uranium-238 — 99.3% of natural uranium.",
};

export function AtomLab() {
  const [z, setZ] = useState(92);
  const [n, setN] = useState(143);
  const el = elementAt(z);
  const a = z + n;
  const note = FEATURED[`${z}-${n}`];
  const shells = useMemo(() => electronShells(z), [z]);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <AtomPicture z={z} n={n} shells={shells} />
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Nucleus builder
            </p>
            <p className="mt-2 font-display text-4xl font-medium tracking-tight">
              {el.symbol}
              <span className="ml-2 align-super font-sans text-base text-muted-foreground">{a}</span>
            </p>
            <p className="text-muted-foreground">{el.name}</p>
            <p className="mt-3 font-mono text-sm tabular-nums text-foreground">
              Z {z} · N {n} · A {a}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {note ?? stability(z, n)}
            </p>
          </div>

          <label className="block">
            <span className="mb-1 flex justify-between text-sm">
              Protons (element)
              <span className="font-mono tabular-nums text-muted-foreground">{z}</span>
            </span>
            <Slider min={1} max={92} step={1} value={[z]} onValueChange={(v) => setZ(v[0] ?? 1)} />
          </label>
          <label className="block">
            <span className="mb-1 flex justify-between text-sm">
              Neutrons
              <span className="font-mono tabular-nums text-muted-foreground">{n}</span>
            </span>
            <Slider min={0} max={160} step={1} value={[n]} onValueChange={(v) => setN(v[0] ?? 0)} />
          </label>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "C-12", zz: 6, nn: 6 },
              { label: "Fe-56", zz: 26, nn: 30 },
              { label: "I-131", zz: 53, nn: 78 },
              { label: "U-235", zz: 92, nn: 143 },
              { label: "U-238", zz: 92, nn: 146 },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setZ(s.zz);
                  setN(s.nn);
                }}
                className={cn(
                  "h-9 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent",
                  z === s.zz && n === s.nn && "bg-primary text-primary-foreground shadow-none",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <NuclideChart selectedZ={z} selectedN={n} onSelect={(zz, nn) => { setZ(zz); setN(nn); }} />
    </div>
  );
}

// Memoize NuclideChart to avoid VDOM re-reconciliation of static SVG elements on slider drags,
// and pre-compute the polyline string once rather than re-formatting 46 coordinate pairs on every render tick.
const NuclideChart = memo(function NuclideChart({
  selectedZ,
  selectedN,
  onSelect: _onSelect,
}: {
  selectedZ: number;
  selectedN: number;
  onSelect: (z: number, n: number) => void;
}) {
  const pointsString = useMemo(() => {
    const list: string[] = [];
    for (let curZ = 1; curZ <= 92; curZ += 2) {
      const stableN = stableNeutrons(curZ);
      list.push(`${(curZ / 92) * 100},${100 - (stableN / 160) * 100}`);
    }
    return list.join(" ");
  }, []);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-medium">Chart of Nuclides (Valley of Stability)</h3>
          <p className="text-xs text-muted-foreground">
            Light elements prefer N = Z; heavier nuclei require extra neutrons (N &gt; Z) to counter electrostatic repulsion.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          Selected: Z={selectedZ}, N={selectedN}
        </span>
      </div>

      <div className="relative h-48 w-full overflow-hidden rounded-lg bg-secondary/40 p-2">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          {/* Reference line N = Z */}
          <line x1="0" y1="100" x2="60" y2="40" stroke="currentColor" strokeOpacity="0.15" strokeDasharray="2,2" strokeWidth="0.5" />

          {/* Valley of stability path */}
          <polyline
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="1.5"
            strokeOpacity="0.6"
            points={pointsString}
          />

          {/* Current Selection Marker */}
          <circle
            cx={(selectedZ / 92) * 100}
            cy={100 - (selectedN / 160) * 100}
            r="3"
            fill="var(--color-primary)"
            stroke="var(--color-card)"
            strokeWidth="0.8"
            className="animate-pulse"
          />
        </svg>

        <div className="absolute bottom-1 left-2 text-[10px] text-muted-foreground">Protons (Z = 1..92) →</div>
        <div className="absolute top-2 left-2 text-[10px] text-muted-foreground">↑ Neutrons (N = 0..160)</div>
      </div>
    </div>
  );
});

function electronShells(z: number) {
  if (z <= 2) return [Math.min(2, z)];
  if (z <= 10) return [2, Math.min(8, z - 2)];
  if (z <= 18) return [2, 8, Math.min(8, z - 10)];
  return [2, 8, 8, 8];
}

// Memoize AtomPicture to eliminate redundant re-renders when parent state updates unchanged props.
const AtomPicture = memo(function AtomPicture({ z, n, shells }: { z: number; n: number; shells: number[] }) {
  const protons = Math.min(z, 14);
  const neutrons = Math.min(n, 16);
  return (
    <div className="rounded-xl bg-card p-4 shadow-border">
      <svg viewBox="0 0 400 400" className="size-full text-primary">
        {shells.map((count, i) => {
          const r = 78 + i * 28;
          return (
            <g key={i}>
              <circle cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeOpacity="0.28" />
              {Array.from({ length: count }, (_, k) => {
                const ang = (k / count) * Math.PI * 2 - Math.PI / 2;
                return (
                  <circle
                    key={k}
                    cx={200 + r * Math.cos(ang)}
                    cy={200 + r * Math.sin(ang)}
                    r="3.4"
                    fill="currentColor"
                  />
                );
              })}
            </g>
          );
        })}
        <circle cx="200" cy="200" r="34" fill="var(--color-secondary)" />
        {Array.from({ length: protons }, (_, i) => {
          const ang = (i / protons) * Math.PI * 2;
          const rad = 8 + (i % 4) * 4.5;
          return (
            <circle
              key={`p${i}`}
              cx={200 + rad * Math.cos(ang)}
              cy={200 + rad * Math.sin(ang)}
              r="5"
              fill="var(--color-foreground)"
            />
          );
        })}
        {Array.from({ length: neutrons }, (_, i) => {
          const ang = (i / neutrons) * Math.PI * 2 + 0.28;
          const rad = 6 + (i % 5) * 4.2;
          return (
            <circle
              key={`n${i}`}
              cx={200 + rad * Math.cos(ang)}
              cy={200 + rad * Math.sin(ang)}
              r="4.3"
              fill="var(--color-muted-foreground)"
            />
          );
        })}
      </svg>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Schematic, not to scale. Bright nucleons are protons; dimmer ones are neutrons.
      </p>
    </div>
  );
});
