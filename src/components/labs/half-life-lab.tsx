import { useEffect, useMemo, useState } from "react";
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

export function HalfLifeLab() {
  const [iso, setIso] = useState<(typeof ISOTOPES)[number]>(ISOTOPES[1]);
  const [halves, setHalves] = useState(0);
  const [playing, setPlaying] = useState(false);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ((i * 37) % N) / N), []);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setHalves((h) => {
        if (h >= 6) {
          setPlaying(false);
          return 6;
        }
        return Math.round((h + 0.05) * 100) / 100;
      });
    }, 50);
    return () => window.clearInterval(t);
  }, [playing]);

  const remainFrac = Math.pow(0.5, halves);
  const remaining = Math.round(N * remainFrac);
  const elapsed = halves * iso.half;
  const elapsedLabel = halves === 0 ? `0 ${iso.unit}` : `${Number(elapsed.toPrecision(3))} ${iso.unit}`;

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

      <div className="rounded-xl bg-card p-4 shadow-border">
        <div className="grid grid-cols-12 gap-1.5">
          {seeds.map((s, i) => {
            const dead = s >= remainFrac;
            return (
              <span
                key={i}
                className="block aspect-square rounded-full transition-opacity duration-200"
                style={{
                  background: dead ? "var(--color-border)" : "var(--color-primary)",
                  opacity: dead ? 0.35 : 1,
                }}
              />
            );
          })}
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
            if (halves >= 6) setHalves(0);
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
