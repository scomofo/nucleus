import { useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { ISOTOPES, remainingFraction } from "@/lib/lab-models";
import { labAudio } from "@/lib/lab-audio";
import { bead, dot, ring } from "@/lib/lab-particles";
import { Diagram, Key, Range, Readings, Workbench } from "./workbench";
import { useClock } from "./use-clock";
import { LabChart } from "./lab-chart";

const columns = 16;
const total = columns * 12;
const maxTime = 6;
const formatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
// A repeatable sample. Successive threshold crossings turn a single nucleus
// into a daughter and briefly mark that exact site.
const sites = Array.from({ length: total }, (_, i) => {
  const position = (i * 101) % total;
  return {
    x: 77.5 + 27 * (position % columns),
    y: 21.5 + 27 * Math.floor(position / columns),
    decay: -Math.log2((i + 0.5) / total),
  };
});

type HalfLifeProps = { isotope: (typeof ISOTOPES)[number]; onChange: (iso: string) => void };

export function HalfLifeLab({ isotope, onChange }: HalfLifeProps) {
  const [halves, setHalves] = useState(0);
  const [playing, setPlaying] = useState(false);
  const fraction = remainingFraction(halves);
  const count = Math.round(total * fraction);
  const elapsed = `${formatter.format(halves * isotope.half)} ${isotope.unit}`;
  useClock(playing, (dt) => {
    const next = Math.min(maxTime, halves + dt / 2.5);
    if (Math.round(total * remainingFraction(next)) < count) labAudio.decayPop();
    setHalves(next);
    if (next >= maxTime) setPlaying(false);
  });

  function draw(ctx: CanvasRenderingContext2D) {
    for (const { x, y, decay } of sites) {
      const age = halves - decay;
      if (age <= 0) bead(ctx, x, y, 10.4, true);
      else {
        dot(ctx, x, y, 7.5, "#c9cec9");
        if (playing && age < 0.15) {
          ctx.globalAlpha = 1 - age / 0.15;
          ctx.lineWidth = 2;
          ring(ctx, x, y, 9 + age * 70, "#eb512b");
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function scrub(value: number) {
    setPlaying(false);
    setHalves(value);
  }

  return (
    <>
      <Workbench
        id="halflife"
        title={isotope.name}
        diagram={<Diagram label={`${count} of ${total} original nuclei remain`} draw={draw} />}
        legend={
          <>
            <Key tone="warm">Original · {count}</Key>
            <Key tone="dim">Decayed · {total - count}</Key>
          </>
        }
      >
        <label className="lab-select">
          <span>Isotope</span>
          <select value={isotope.id} onChange={(e) => onChange(e.target.value)}>
            {ISOTOPES.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <Readings
          items={{
            "Half-life": `${formatter.format(isotope.half)} ${isotope.unit}`,
            Remaining: `${(fraction * 100).toFixed(1)}%`,
          }}
        />
        <div>
          <Range
            label="Half-lives"
            max={maxTime}
            value={halves}
            step={0.01}
            display={halves.toFixed(2)}
            onChange={scrub}
          />
          <p>Elapsed time · {elapsed}</p>
        </div>
        <div className="lab-actions">
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (halves >= maxTime) setHalves(0);
              setPlaying(!playing);
              labAudio.click();
            }}
          >
            {playing ? (
              <>
                <Pause /> Pause
              </>
            ) : (
              <>
                <Play /> {halves >= maxTime ? "Replay" : "Play"}
              </>
            )}
          </button>
          <button type="button" className="btn" onClick={() => scrub(0)}>
            <RotateCcw /> Reset
          </button>
        </div>
        <p>Daughter product · {isotope.daughter}</p>
      </Workbench>
      <LabChart plot="decay" x={halves} y={100 * fraction} />
    </>
  );
}
