import { memo, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Slider } from "@/components/ui/slider";
import { elementAt } from "@/lib/curriculum";
import { labAudio } from "@/lib/lab-audio";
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

function stabilityLevel(z: number, n: number): "stable" | "near" | "far" {
  const target = stableNeutrons(z);
  const band = 2 + z / 18;
  const d = Math.abs(n - target);
  if (d <= band * 0.45) return "stable";
  if (d <= band) return "near";
  return "far";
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

const SHELL_NAMES = ["K", "L", "M", "N", "O"];

export function AtomLab({ initialZ, initialN }: { initialZ?: number; initialN?: number }) {
  const [z, setZ] = useState(() => Math.min(92, Math.max(1, initialZ ?? 92)));
  const [n, setN] = useState(() => Math.min(160, Math.max(0, initialN ?? 143)));
  const navigate = useNavigate({ from: "/labs" });
  const el = elementAt(z);
  const a = z + n;
  const note = FEATURED[`${z}-${n}`];
  const shells = useMemo(() => electronShells(z), [z]);
  const level = stabilityLevel(z, n);

  // Keep shareable URL in sync (debounced via replace)
  useEffect(() => {
    const t = window.setTimeout(() => {
      navigate({
        search: (prev) => ({ ...prev, lab: "atom", z, n, rod: undefined }),
        replace: true,
      });
    }, 180);
    return () => window.clearTimeout(t);
  }, [z, n, navigate]);

  const caption = `${el.name}-${a}: ${shells.map((c, i) => `${SHELL_NAMES[i] || i + 1}:${c}`).join(" · ")} · ${level === "far" ? "unstable region" : level === "near" ? "near valley" : "stable region"}`;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <AtomPicture z={z} n={n} shells={shells} level={level} />
        <div className="flex flex-col gap-5 sm:gap-6">
          <div>
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Nucleus builder</p>
            <p className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              {el.symbol}
              <span className="ml-2 align-super font-sans text-base text-muted-foreground">{a}</span>
            </p>
            <p className="text-muted-foreground">{el.name}</p>
            <p className="mt-3 font-mono text-sm tabular-nums text-foreground">Z {z} · N {n} · A {a}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note ?? stability(z, n)}</p>
            <p className="lab-caption mt-2">{caption}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className={cn("inline-block size-2.5 rounded-full", level === "stable" && "bg-ok", level === "near" && "bg-warn", level === "far" && "bg-destructive")} />
              <span className="text-xs text-muted-foreground capitalize">{level === "far" ? "Unstable" : level === "near" ? "Near valley" : "Stable region"}</span>
            </div>
          </div>

          <label className="block">
            <span className="mb-1 flex justify-between text-sm">Protons (element)<span className="font-mono tabular-nums text-muted-foreground">{z}</span></span>
            <Slider min={1} max={92} step={1} value={[z]} onValueChange={(v) => { setZ(v[0] ?? 1); labAudio.click(); }} />
          </label>
          <label className="block">
            <span className="mb-1 flex justify-between text-sm">Neutrons<span className="font-mono tabular-nums text-muted-foreground">{n}</span></span>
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
                onClick={() => { setZ(s.zz); setN(s.nn); labAudio.click(); }}
                className={cn("h-9 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent", z === s.zz && n === s.nn && "bg-primary text-primary-foreground shadow-none")}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <NuclideChart selectedZ={z} selectedN={n} />
    </div>
  );
}

// Pre-computed valley of stability polyline points for the Chart of Nuclides SVG
const STABLE_VALLEY_POINTS = (() => {
  const list: string[] = [];
  for (let curZ = 1; curZ <= 92; curZ += 2) {
    list.push(`${(curZ / 92) * 100},${100 - (stableNeutrons(curZ) / 160) * 100}`);
  }
  return list.join(" ");
})();

const NuclideChart = memo(function NuclideChart({
  selectedZ,
  selectedN,
}: {
  selectedZ: number;
  selectedN: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-medium">Chart of Nuclides (Valley of Stability)</h3>
          <p className="text-xs text-muted-foreground">Light elements prefer N = Z; heavier nuclei need extra neutrons.</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">Z={selectedZ}, N={selectedN}</span>
      </div>
      <div className="relative h-40 w-full overflow-hidden rounded-lg bg-secondary/40 p-2 sm:h-52">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          <polyline fill="none" stroke="var(--color-ok)" strokeWidth="8" strokeOpacity="0.08" points={STABLE_VALLEY_POINTS} />
          <polyline fill="none" stroke="var(--color-primary)" strokeWidth="1.6" className="chart-pulse" points={STABLE_VALLEY_POINTS} />
          <circle cx={(selectedZ / 92) * 100} cy={100 - (selectedN / 160) * 100} r="3.2" fill="var(--color-primary)" stroke="var(--color-card)" strokeWidth="0.9" />
        </svg>
      </div>
    </div>
  );
});

function electronShells(z: number) {
  if (z <= 2) return [Math.min(2, z)];
  if (z <= 10) return [2, Math.min(8, z - 2)];
  if (z <= 18) return [2, 8, Math.min(8, z - 10)];
  if (z <= 36) return [2, 8, 18, Math.min(8, z - 28)];
  if (z <= 54) return [2, 8, 18, 18, Math.min(8, z - 46)];
  return [2, 8, 18, 18, 8];
}

// Pre-computed static lookup tables for proton, neutron, and electron shell positions
// across finite domain counts (protons 0-18, neutrons 0-22, electrons 0-18 per shell)
// to eliminate dynamic array allocations, trigonometric math, and useMemo overhead during renders.
const STATIC_PROTONS = Array.from({ length: 19 }, (_, count) =>
  Array.from({ length: count }, (_, i) => {
    const layer = Math.floor(Math.sqrt(i));
    const idxInLayer = i - layer * layer;
    const countInLayer = 2 * layer + 1;
    const ang = (idxInLayer / countInLayer) * Math.PI * 2 + layer * 0.4;
    const rad = 4 + layer * 5.2;
    return { x: rad * Math.cos(ang), y: rad * Math.sin(ang), delay: (i % 7) * 0.12 };
  }),
);

const STATIC_NEUTRONS = Array.from({ length: 23 }, (_, count) =>
  Array.from({ length: count }, (_, i) => {
    const layer = Math.floor(Math.sqrt(i + 0.5));
    const idxInLayer = i - layer * layer;
    const countInLayer = 2 * layer + 1;
    const ang = (idxInLayer / countInLayer) * Math.PI * 2 + layer * 0.55 + 0.7;
    const rad = 5.5 + layer * 5.0;
    return { x: rad * Math.cos(ang), y: rad * Math.sin(ang), delay: (i % 9) * 0.09 };
  }),
);

const STATIC_ELECTRONS = Array.from({ length: 19 }, (_, count) =>
  Array.from({ length: count }, (_, k) => {
    const ang = count > 0 ? (k / count) * Math.PI * 2 - Math.PI / 2 : 0;
    return {
      cosAng: Math.cos(ang),
      sinAng: Math.sin(ang),
      dur: 1.8 + (k % 3) * 0.4,
    };
  }),
);

const AtomPicture = memo(function AtomPicture({
  z, n, shells, level,
}: {
  z: number; n: number; shells: number[]; level: "stable" | "near" | "far";
}) {
  const protons = Math.min(z, 18);
  const neutrons = Math.min(n, 22);

  // Fast O(1) lookup from pre-computed static tables: 0 runtime array allocations or trig math
  const protonPositions = STATIC_PROTONS[protons] ?? STATIC_PROTONS[0]!;
  const neutronPositions = STATIC_NEUTRONS[neutrons] ?? STATIC_NEUTRONS[0]!;

  const glowColor = level === "stable" ? "var(--color-ok)" : level === "near" ? "var(--color-warn)" : "var(--color-destructive)";

  return (
    <div className="rounded-xl bg-card p-3 shadow-border sm:p-4">
      <svg viewBox="0 0 400 400" className="size-full text-primary">
        <circle cx="200" cy="200" r="56" fill={glowColor} opacity={level === "far" ? 0.12 : 0.07}>
          {level === "far" && <animate attributeName="opacity" values="0.08;0.18;0.08" dur="1.6s" repeatCount="indefinite" />}
        </circle>
        <circle cx="200" cy="200" r="40" fill="var(--color-secondary)" className="breathe" />

        {shells.map((count, i) => {
          const r = 78 + i * 32;
          const duration = 9 + i * 4;
          const electronPositions = STATIC_ELECTRONS[count] ?? STATIC_ELECTRONS[0]!;
          return (
            <g key={i}>
              <circle cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeOpacity={0.12 + i * 0.03} strokeWidth="1" />
              <circle cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth={14 + i * 2} />
              <text x={200 + r - 4} y="204" fill="var(--color-muted-foreground)" fontSize="9" opacity="0.7">{SHELL_NAMES[i]}</text>
              <g className="electron-orbit" style={{ "--orbit-duration": `${duration}s` } as React.CSSProperties}>
                {electronPositions.map((pos, k) => (
                  <circle key={k} cx={200 + r * pos.cosAng} cy={200 + r * pos.sinAng} r="3.2" fill="currentColor" opacity="0.9">
                    <animate attributeName="opacity" values="0.65;1;0.65" dur={`${pos.dur}s`} repeatCount="indefinite" />
                  </circle>
                ))}
              </g>
            </g>
          );
        })}

        {neutronPositions.map((p, i) => (
          <circle key={`n${i}`} cx={200 + p.x} cy={200 + p.y} r="4.4" fill="var(--color-muted-foreground)" className="nucleon-jiggle" style={{ animationDelay: `${p.delay}s` }} />
        ))}
        {protonPositions.map((p, i) => (
          <circle key={`p${i}`} cx={200 + p.x} cy={200 + p.y} r="5" fill="var(--color-foreground)" className="nucleon-jiggle" style={{ animationDelay: `${p.delay}s` }} />
        ))}
      </svg>
      <p className="mt-2 text-center text-xs text-muted-foreground">Shells labeled K–O · bright = protons · dim = neutrons</p>
    </div>
  );
});
