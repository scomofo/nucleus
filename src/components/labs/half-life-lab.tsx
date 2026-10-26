import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { labAudio } from "@/lib/lab-audio";

const ISOTOPES = [
  { id: "i131", name: "Iodine-131", half: 8, unit: "days", note: "Thyroid medicine and a short-lived fission product.", daughter: "Xe-131 (stable)" },
  { id: "cs137", name: "Cesium-137", half: 30.1, unit: "years", note: "A dominant gamma emitter in aged spent fuel.", daughter: "Ba-137m → Ba-137" },
  { id: "c14", name: "Carbon-14", half: 5730, unit: "years", note: "Cosmic-ray product used to date organic matter.", daughter: "N-14 (stable)" },
  { id: "pu239", name: "Plutonium-239", half: 24110, unit: "years", note: "Fissile actinide; sets part of the millennial waste clock.", daughter: "U-235" },
  { id: "u235", name: "Uranium-235", half: 704, unit: "million years", note: "The rare fissile isotope in natural uranium.", daughter: "Th-231 chain" },
  { id: "u238", name: "Uranium-238", half: 4.47, unit: "billion years", note: "Age of the Earth, roughly: still here because it barely decays.", daughter: "Th-234 chain" },
] as const;

type IsoId = (typeof ISOTOPES)[number]["id"];

const COLS = 12;
const N = COLS * 12;
const PARTICLE_CAP = 28;

// Optimization: Pre-compute static seed values once at module load to avoid recreation/memoization overhead
const SEEDS = Array.from({ length: N }, (_, i) => ((i * 37) % N) / N);

// Optimization: Pre-compute static exponential decay curve SVG points once at module load
const CURVE_POINTS = (() => {
  const pts: string[] = [];
  for (let h = 0; h <= 6; h += 0.15) {
    const frac = Math.pow(0.5, h);
    pts.push(`${(h / 6) * 100},${100 - frac * 92}`);
  }
  return pts.join(" ");
})();

type Particle = { id: number; x: number; y: number; dx: number; dy: number; born: number; kind: "alpha" | "gamma" };

function resolveIso(id?: string) {
  return ISOTOPES.find((i) => i.id === id) ?? ISOTOPES[1];
}

// Optimization: Extract and memoize particle overlay to compute `now` once per render pass
// and skip VDOM reconciliations on ticks where particle state is unchanged.
const ParticleOverlay = memo(function ParticleOverlay({ particles }: { particles: Particle[] }) {
  if (!particles.length) return null;
  const now = performance.now();
  return (
    <div className="pointer-events-none absolute inset-3 sm:inset-4">
      {particles.map((pt) => {
        const age = (now - pt.born) / 800;
        const opacity = Math.max(0, 1 - age);
        if (pt.kind === "gamma") {
          return (
            <span
              key={pt.id}
              className="absolute block h-px w-5 origin-left bg-warn"
              style={{
                left: `calc(${(pt.x / COLS) * 100}% + 4px)`,
                top: `calc(${(pt.y / 12) * 100}% + 6px)`,
                opacity: opacity * 0.8,
                transform: `rotate(${pt.dx * 3}deg) translateX(${age * 14}px) scaleX(${1 + age})`,
              }}
            />
          );
        }
        return (
          <span
            key={pt.id}
            className="absolute block size-2 rounded-full bg-primary"
            style={{
              left: `calc(${(pt.x / COLS) * 100}% + 4px)`,
              top: `calc(${(pt.y / 12) * 100}% + 4px)`,
              opacity,
              transform: `translate(${pt.dx * age}px, ${pt.dy * age}px) scale(${1 - age * 0.55})`,
              boxShadow: "0 0 8px var(--color-primary)",
            }}
          />
        );
      })}
    </div>
  );
});

// Optimization: Pass discrete remaining count instead of continuous float remainFrac
// so React.memo can skip re-rendering 144 grid VDOM nodes on ticks where remaining count is unchanged.
const NucleiGrid = memo(function NucleiGrid({ remaining }: { remaining: number }) {
  return (
    <div className="grid grid-cols-12 gap-1 sm:gap-1.5">
      {SEEDS.map((s, i) => {
        const dead = s >= remaining / N;
        return (
          <span
            key={i}
            className="block aspect-square rounded-full transition-all duration-300"
            style={{
              background: dead ? "var(--color-border)" : "var(--color-primary)",
              opacity: dead ? 0.22 : 1,
              transform: dead ? "scale(0.7)" : "scale(1)",
              boxShadow: dead ? "none" : "0 0 7px color-mix(in oklab, var(--color-primary) 45%, transparent)",
            }}
          />
        );
      })}
    </div>
  );
});

// Optimization: Memoize decay curve SVG panel to avoid re-rendering SVG during particle animation ticks.
const DecayCurveChart = memo(function DecayCurveChart({
  remainFrac,
  markerX,
  markerY,
  daughter,
}: {
  remainFrac: number;
  markerX: number;
  markerY: number;
  daughter: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium">Exponential decay curve</h3>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">N/N₀ = {remainFrac.toFixed(3)}</span>
      </div>
      <div className="relative h-24 w-full sm:h-28">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          <line x1="0" y1="100" x2="100" y2="100" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
          <polyline fill="none" stroke="var(--color-primary)" strokeWidth="1.8" strokeOpacity="0.75" points={CURVE_POINTS} />
          <circle cx={markerX} cy={markerY} r="2.8" fill="var(--color-primary)" />
        </svg>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Daughter: {daughter}</p>
    </div>
  );
});

export function HalfLifeLab({ initialIso }: { initialIso?: string }) {
  const [iso, setIso] = useState(() => resolveIso(initialIso));
  const [halves, setHalves] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const prevRemain = useRef(N);
  const particleId = useRef(0);
  const navigate = useNavigate({ from: "/labs" });

  useEffect(() => {
    navigate({
      search: (prev) => ({
        ...prev,
        lab: "halflife",
        iso: iso.id,
        rod: undefined,
        z: undefined,
        n: undefined,
      }),
      replace: true,
    });
  }, [iso.id, navigate]);

  useEffect(() => {
    const remainFrac = Math.pow(0.5, halves);
    const remaining = Math.round(N * remainFrac);
    if (remaining < prevRemain.current) {
      const newlyDead = prevRemain.current - remaining;
      const newParts: Particle[] = [];
      let found = 0;
      const limit = Math.min(newlyDead, 8);
      for (let i = 0; i < N && found < limit; i++) {
        if (SEEDS[i]! >= remainFrac) {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          newParts.push({
            id: particleId.current++,
            x: col,
            y: row,
            dx: (Math.random() - 0.5) * 22,
            dy: -10 - Math.random() * 18,
            born: performance.now(),
            kind: Math.random() > 0.55 ? "gamma" : "alpha",
          });
          found++;
        }
      }
      if (newParts.length) {
        labAudio.decayPop();
        setParticles((p) => [...p.slice(-(PARTICLE_CAP - newParts.length)), ...newParts]);
      }
    }
    prevRemain.current = remaining;
  }, [halves]);

  const hasParticles = particles.length > 0;

  useEffect(() => {
    if (!hasParticles) return;
    const t = window.setInterval(() => {
      const now = performance.now();
      setParticles((p) => p.filter((pt) => now - pt.born < 800));
    }, 100);
    return () => window.clearInterval(t);
  }, [hasParticles]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setHalves((h) => {
        if (h >= 6) {
          setPlaying(false);
          return 6;
        }
        return Math.round((h + 0.035) * 100) / 100;
      });
    }, 40);
    return () => window.clearInterval(t);
  }, [playing]);

  const remainFrac = Math.pow(0.5, halves);
  const remaining = Math.round(N * remainFrac);
  const elapsed = halves * iso.half;
  const elapsedLabel = halves === 0 ? `0 ${iso.unit}` : `${Number(elapsed.toPrecision(3))} ${iso.unit}`;

  const markerX = (halves / 6) * 100;
  const markerY = 100 - remainFrac * 92;

  const caption =
    halves === 0
      ? `${iso.name} sample full. Daughter product: ${iso.daughter}.`
      : halves >= 6
        ? `~1.6% left after 6 half-lives. Most of the sample is now ${iso.daughter}.`
        : `${remaining} of ${N} nuclei left (${(remainFrac * 100).toFixed(1)}%). Clock: ${elapsedLabel}.`;

  function pickIso(item: (typeof ISOTOPES)[number]) {
    labAudio.click();
    setIso(item);
    setHalves(0);
    setPlaying(false);
    setParticles([]);
    prevRemain.current = N;
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
        {ISOTOPES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => pickIso(item)}
            className={
              item.id === iso.id
                ? "h-9 shrink-0 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground"
                : "h-9 shrink-0 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent"
            }
          >
            {item.name}
          </button>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">{iso.note}</p>
      <p className="lab-caption">{caption}</p>

      <div className="relative rounded-xl bg-card p-3 shadow-border sm:p-4">
        <NucleiGrid remaining={remaining} />
        <ParticleOverlay particles={particles} />
      </div>

      <DecayCurveChart remainFrac={remainFrac} markerX={markerX} markerY={markerY} daughter={iso.daughter} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat label="Half-lives elapsed" value={halves.toFixed(1)} />
        <Stat label="Nuclei remaining" value={`${remaining} / ${N}`} />
        <Stat label="Clock" value={elapsedLabel} />
      </div>

      <label className="block">
        <span className="mb-1 flex justify-between text-sm">
          Advance time
          <span className="font-mono tabular-nums text-muted-foreground">{halves.toFixed(1)} T½</span>
        </span>
        <Slider min={0} max={6} step={0.1} value={[halves]} onValueChange={(v) => { setPlaying(false); setHalves(v[0] ?? 0); }} />
      </label>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            if (halves >= 6) {
              setHalves(0);
              setParticles([]);
              prevRemain.current = N;
            }
            setPlaying((p) => !p);
          }}
        >
          {playing ? "Pause" : "Play decay"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setPlaying(false);
            setHalves(0);
            setParticles([]);
            prevRemain.current = N;
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-secondary px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-sm tabular-nums">{value}</p>
    </div>
  );
}

// silence unused type warning in some tooling
void (null as unknown as IsoId);
