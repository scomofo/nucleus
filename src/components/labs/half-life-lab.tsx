import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const ISOTOPES = [
  { id: "i131", name: "Iodine-131", half: 8, unit: "days", note: "Thyroid medicine and a short-lived fission product." },
  { id: "cs137", name: "Cesium-137", half: 30.1, unit: "years", note: "A dominant gamma emitter in aged spent fuel." },
  { id: "c14", name: "Carbon-14", half: 5730, unit: "years", note: "Cosmic-ray product used to date organic matter." },
  { id: "pu239", name: "Plutonium-239", half: 24110, unit: "years", note: "Fissile actinide; sets part of the millennial waste clock." },
  { id: "u235", name: "Uranium-235", half: 704, unit: "million years", note: "The rare fissile isotope in natural uranium." },
  { id: "u238", name: "Uranium-238", half: 4.47, unit: "billion years", note: "Age of the Earth, roughly: still here because it barely decays." },
] as const;

const COLS = 12;
const N = COLS * 12;

type Particle = { id: number; x: number; y: number; dx: number; dy: number; born: number; kind: "alpha" | "gamma" };

export function HalfLifeLab() {
  const [iso, setIso] = useState<(typeof ISOTOPES)[number]>(ISOTOPES[1]);
  const [halves, setHalves] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ((i * 37) % N) / N), []);
  const prevRemain = useRef(N);
  const particleId = useRef(0);

  useEffect(() => {
    const remainFrac = Math.pow(0.5, halves);
    const remaining = Math.round(N * remainFrac);
    if (remaining < prevRemain.current) {
      const newlyDead = prevRemain.current - remaining;
      const newParts: Particle[] = [];
      let found = 0;
      for (let i = 0; i < N && found < Math.min(newlyDead, 10); i++) {
        if (seeds[i]! >= remainFrac) {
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
        setParticles((p) => [...p.slice(-24), ...newParts]);
      }
    }
    prevRemain.current = remaining;
  }, [halves, seeds]);

  useEffect(() => {
    if (!particles.length) return;
    const t = window.setInterval(() => {
      const now = performance.now();
      setParticles((p) => p.filter((pt) => now - pt.born < 800));
    }, 100);
    return () => window.clearInterval(t);
  }, [particles.length > 0]);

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

  // Decay curve points
  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let h = 0; h <= 6; h += 0.15) {
      const frac = Math.pow(0.5, h);
      const x = (h / 6) * 100;
      const y = 100 - frac * 92;
      pts.push(`${x},${y}`);
    }
    return pts.join(" ");
  }, []);

  const markerX = (halves / 6) * 100;
  const markerY = 100 - remainFrac * 92;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {ISOTOPES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setIso(item);
              setHalves(0);
              setPlaying(false);
              setParticles([]);
              prevRemain.current = N;
            }}
            className={
              item.id === iso.id
                ? "h-9 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground"
                : "h-9 rounded-full px-3 text-xs font-medium shadow-border-hover hover:bg-accent"
            }
          >
            {item.name}
          </button>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">{iso.note}</p>

      <div className="relative rounded-xl bg-card p-4 shadow-border">
        <div className="grid grid-cols-12 gap-1.5">
          {seeds.map((s, i) => {
            const dead = s >= remainFrac;
            return (
              <span
                key={i}
                className="block aspect-square rounded-full transition-all duration-300"
                style={{
                  background: dead ? "var(--color-border)" : "var(--color-primary)",
                  opacity: dead ? 0.22 : 1,
                  transform: dead ? "scale(0.7)" : "scale(1)",
                  boxShadow: dead
                    ? "none"
                    : "0 0 7px color-mix(in oklab, var(--color-primary) 45%, transparent)",
                }}
              />
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-4">
          {particles.map((pt) => {
            const age = (performance.now() - pt.born) / 800;
            const opacity = Math.max(0, 1 - age);
            const scale = 1 - age * 0.55;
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
                  transform: `translate(${pt.dx * age}px, ${pt.dy * age}px) scale(${scale})`,
                  boxShadow: "0 0 8px var(--color-primary)",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Live decay curve */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium">Exponential decay curve</h3>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            N/N₀ = {remainFrac.toFixed(3)}
          </span>
        </div>
        <div className="relative h-28 w-full">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
            {/* Grid */}
            <line x1="0" y1="100" x2="100" y2="100" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.4" strokeDasharray="2 2" />
            <line x1="0" y1="8" x2="100" y2="8" stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.4" strokeDasharray="2 2" />

            <polyline
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="1.8"
              strokeOpacity="0.75"
              points={curvePoints}
            />

            {/* Current position */}
            <circle cx={markerX} cy={markerY} r="2.8" fill="var(--color-primary)" />
            <line
              x1={markerX}
              y1={markerY}
              x2={markerX}
              y2="100"
              stroke="var(--color-primary)"
              strokeOpacity="0.25"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.5"
            />
          </svg>
          <div className="absolute bottom-0 left-0 text-[10px] text-muted-foreground">0</div>
          <div className="absolute bottom-0 right-0 text-[10px] text-muted-foreground">6 T½</div>
          <div className="absolute top-0 left-0 text-[10px] text-muted-foreground">N₀</div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Half-lives elapsed" value={halves.toFixed(1)} />
        <Stat label="Nuclei remaining" value={`${remaining} / ${N}`} />
        <Stat label="Clock" value={elapsedLabel} />
      </div>

      <label className="block">
        <span className="mb-1 flex justify-between text-sm">
          Advance time
          <span className="font-mono tabular-nums text-muted-foreground">{halves.toFixed(1)} T½</span>
        </span>
        <Slider
          min={0}
          max={6}
          step={0.1}
          value={[halves]}
          onValueChange={(v) => {
            setPlaying(false);
            setHalves(v[0] ?? 0);
          }}
        />
      </label>

      <div className="flex gap-2">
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
