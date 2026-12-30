import { useEffect, useState } from "react";
import { OctagonAlert, Pause, Play, RotateCcw } from "lucide-react";
import { labAudio } from "@/lib/lab-audio";
import {
  createReactorState,
  DEFAULT_ROD,
  keff,
  period,
  rhoDollars,
  stepReactor,
} from "@/lib/reactor-physics";
import { ReactorSchematic } from "./reactor-core";
import { useClock } from "./use-clock";
import { Key, Range, Readings, Workbench } from "./workbench";

type ReactorProps = { rod: number; onChange: (value: number) => void };

export function ReactorLab({ rod, onChange }: ReactorProps) {
  const [view, setView] = useState(() => createReactorState({ rod }));
  const [running, setRunning] = useState(true);
  const [target, setTarget] = useState(75);
  const [auto, setAuto] = useState(false);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    setView((current) => (current.scram || current.rod === rod ? current : { ...current, rod }));
  }, [rod]);

  useClock(running, (dt) => {
    const next = { ...view, c: [...view.c] };
    stepReactor(next, dt * 3, auto ? target / 100 : undefined);
    if (!view.scram && next.scram) {
      labAudio.scram();
      setAuto(false);
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase((p) => p + dt * next.n);
    }
    setView(next);
  });

  function insert(value: number) {
    setAuto(false);
    setView({ ...view, rod: value });
    onChange(value);
    labAudio.rodStep();
  }
  function reset() {
    setView(createReactorState());
    setAuto(false);
    setTarget(75);
    onChange(DEFAULT_ROD);
    setPhase(0);
  }
  function scram() {
    labAudio.scram();
    setAuto(false);
    setView({ ...view, scram: true });
    setRunning(true);
  }
  function toggleAuto() {
    if (auto) insert(Math.round(view.rod));
    else setAuto(true);
  }
  const k = keff(view);
  const t = period(view);
  const status = view.scram
    ? "Shutdown"
    : Math.abs(k - 1) < 1e-5
      ? "Near critical"
      : k > 1
        ? "Supercritical"
        : "Subcritical";
  const periodLabel = t === null || Math.abs(t) > 9999 ? "∞" : `${t.toFixed(1)} s`;
  return (
    <>
      <Workbench
        id="reactor"
        title={running ? status : "Paused"}
        diagram={<ReactorSchematic rod={view.rod} power={view.n} phase={phase} />}
        legend={
          <>
            <Key tone="ink">Control rods</Key>
            <Key tone="warm">Heat</Key>
            <Key tone="cool">Coolant</Key>
          </>
        }
      >
        <Readings
          items={{
            Power: `${(view.n * 100).toFixed(1)}%`,
            "k-eff": k.toFixed(5),
            Reactivity: `${rhoDollars(view).toFixed(2)} $`,
            Period: periodLabel,
            Fuel: `${view.tfuel.toFixed(0)} °C`,
            Coolant: `${view.tcool.toFixed(0)} °C`,
          }}
        />
        {view.scram ? (
          <p role="status" className="lab-alert">
            {view.trip ? `${view.trip} limit reached. Automatic shutdown.` : "Emergency shutdown."}{" "}
            The rods move to full insertion. Reset to unlock them.
          </p>
        ) : (
          <>
            <div>
              <Range
                label="Control rod insertion"
                value={Math.round(view.rod)}
                display={`${Math.round(view.rod)}%`}
                onChange={insert}
              />
              <div className="lab-presets" role="group" aria-label="Rod presets">
                {[40, 50, 70].map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={!auto && view.rod === p}
                    onClick={() => insert(p)}
                  >
                    Rods {p}%
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="lab-check">
                <input type="checkbox" checked={auto} onChange={toggleAuto} />
                Automatic power control
              </label>
              {auto && (
                <Range
                  label="Power demand"
                  min={10}
                  step={5}
                  value={target}
                  display={`${target}%`}
                  onChange={setTarget}
                />
              )}
            </div>
          </>
        )}
        <div className="lab-actions">
          <button type="button" className="btn primary" disabled={view.scram} onClick={scram}>
            <OctagonAlert />
            Scram
          </button>
          <button type="button" className="btn" onClick={() => setRunning(!running)}>
            {running ? (
              <>
                <Pause />
                Pause
              </>
            ) : (
              <>
                <Play />
                Run
              </>
            )}
          </button>
          <button type="button" className="btn" onClick={reset}>
            <RotateCcw />
            Reset
          </button>
        </div>
      </Workbench>
      <section className="lab-note">
        <h3>Balancing the reaction</h3>
        <p>
          At k-eff = 1, each generation of neutrons replaces itself on average. As the fuel and
          coolant warm up, negative feedback reduces reactivity. Try moving the rods from 50% to 40%
          and watch the power settle.
        </p>
        <p>
          This model uses six delayed neutron groups and a simplified heating loop. The clock runs
          at 3× with stretched neutron times. A limit on fuel temperature, coolant temperature,
          power or k-eff can trigger automatic shutdown.
        </p>
      </section>
    </>
  );
}
