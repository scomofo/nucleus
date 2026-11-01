import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ReactorSchematic } from "@/components/labs/reactor-core";
import {
  createReactorState,
  formatPeriod,
  keff,
  period,
  rhoDollars,
  stepReactor,
  type ReactorState,
} from "@/lib/reactor-physics";
import { cn } from "@/lib/utils";

class ReactorAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }
  private initCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  public playScram() {
    const ctx = this.initCtx();
    if (!ctx || this.muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.35);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      /* ignore */
    }
  }
  public playAlarm() {
    const ctx = this.initCtx();
    if (!ctx || this.muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(660, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      /* ignore */
    }
  }
}
const audio = new ReactorAudio();

const TRIP = { fuel: 900, cool: 340, power: 110, keff: 1.006 };

export function ReactorLab(props: { initialRod?: number } = {}) {
  // Optimization: Lazy-initialize mutable simulation ref.
  // Passing createReactorState(...) directly to useRef(...) executes on EVERY render pass
  // (~30 times/sec during active RAF loop), allocating discarded objects and arrays each tick.
  const sim = useRef<ReactorState | null>(null);
  const currentSim = (sim.current ??= createReactorState({ rod: props.initialRod ?? 62, n: 0.2 }));

  // Lazy-initialize React state only once during mounting
  const [view, setView] = useState<ReactorState>(() => createReactorState({ rod: props.initialRod ?? 62, n: 0.2 }));
  const [running, setRunning] = useState(true);
  const [muted, setMuted] = useState(false);
  const [demand, setDemand] = useState(100);
  const [autoDemand, setAutoDemand] = useState(false);
  const demandRef = useRef(demand);
  const autoRef = useRef(autoDemand);
  demandRef.current = demand;
  autoRef.current = autoDemand;
  const lastAlarm = useRef(0);
  const navigate = useNavigate({ from: "/labs" });
  const rodRounded = Math.round(view.rod);

  useEffect(() => {
    const t = window.setTimeout(() => {
      navigate({
        search: (prev) => ({
          ...prev,
          lab: "reactor",
          rod: rodRounded,
          z: undefined,
          n: undefined,
          iso: undefined,
        }),
        replace: true,
      });
    }, 220);
    return () => window.clearTimeout(t);
  }, [rodRounded, navigate]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let lastUI = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (autoRef.current && !currentSim.scram) {
        const err = demandRef.current / 100 - currentSim.n;
        if (Math.abs(err) > 0.02) {
          currentSim.rod = Math.max(0, Math.min(100, currentSim.rod - err * 8 * dt * 12));
        }
      }

      stepReactor(currentSim, dt);

      if (now - lastUI >= 33) {
        lastUI = now;
        // Optimization: Shallow clone currentSim without re-spreading the precursor array `c`
        // on every 30 FPS UI update. The `c` array is only used internally by stepReactor()
        // and is never read or mutated by the view layer.
        setView({ ...currentSim });
      }
      if (currentSim.tfuel > TRIP.fuel || currentSim.tcool > TRIP.cool) {
        if (now - lastAlarm.current > 1200) {
          lastAlarm.current = now;
          audio.playAlarm();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setView({ ...currentSim });
    };
  }, [running, currentSim]);

  const k = keff(view);
  const powerPct = view.n * 100;
  const warn = view.tfuel > TRIP.fuel || view.tcool > TRIP.cool;
  const T = period(view);
  const rho$ = rhoDollars(view);

  function setRod(v: number) {
    currentSim.rod = v;
    currentSim.scram = false;
    setAutoDemand(false);
    setView({ ...currentSim });
  }

  function reset() {
    const next = createReactorState({ rod: props.initialRod ?? 62, n: 0.2 });
    sim.current = next;
    setView(next);
    setAutoDemand(false);
    setDemand(100);
  }

  const caption = view.scram
    ? "SCRAM — rods driving in. Prompt drop, then delayed-neutron tail."
    : warn
      ? `Trip margin thin: fuel ${view.tfuel.toFixed(0)}°C · coolant ${view.tcool.toFixed(0)}°C.`
      : autoDemand
        ? `Auto demand ${demand}% · actual ${powerPct.toFixed(0)}% · period ${formatPeriod(T)}.`
        : rho$ > 0.15
          ? `Supercritical (${rho$.toFixed(2)}$). Period ${formatPeriod(T)} — power rising.`
          : rho$ < -0.15
            ? `Subcritical (${rho$.toFixed(2)}$). Period ${formatPeriod(T)} — power falling.`
            : `Near critical (${rho$.toFixed(2)}$). Rods ${view.rod.toFixed(0)}% · power ${powerPct.toFixed(0)}%.`;

  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
      <ReactorSchematic
        rod={view.rod}
        power={view.n}
        hot={warn}
        tcool={view.tcool}
        tfuel={view.tfuel}
        scram={view.scram}
        demand={autoDemand ? demand / 100 : undefined}
      />
      <div className="flex flex-col gap-4 sm:gap-5">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Control room</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Real-time point kinetics with six delayed groups, Doppler and moderator feedback, and a lumped thermal model.
          Time constants are stretched so you can feel the lag.
        </p>
        <p className="lab-caption">{caption}</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Gauge label="Power" value={`${powerPct.toFixed(0)}%`} warn={powerPct > TRIP.power} />
          <Gauge label="k-eff" value={k.toFixed(5)} warn={k > TRIP.keff} />
          <Gauge label="ρ ($)" value={`${rho$ >= 0 ? "+" : ""}${rho$.toFixed(2)}`} warn={rho$ > 0.5} />
          <Gauge label="Period" value={formatPeriod(T)} warn={T != null && T > 0 && T < 5} />
          <Gauge label="Fuel" value={`${view.tfuel.toFixed(0)} °C`} warn={view.tfuel > TRIP.fuel} />
          <Gauge label="Coolant" value={`${view.tcool.toFixed(0)} °C`} warn={view.tcool > TRIP.cool} />
        </div>

        <p className="text-[11px] text-muted-foreground">
          Physics — 6 delayed groups · β≈0.0065 · Doppler + moderator feedback · stretched Λ for teaching
        </p>

        <label className="block">
          <span className="mb-1 flex justify-between text-sm">
            Control rod insertion
            <span className="font-mono tabular-nums text-muted-foreground">{view.rod.toFixed(0)}%</span>
          </span>
          <Slider min={0} max={100} step={1} value={[view.rod]} onValueChange={(v) => setRod(v[0] ?? 62)} />
          <span className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>Withdrawn</span>
            <span>Fully in</span>
          </span>
        </label>

        <label className="block">
          <span className="mb-1 flex justify-between text-sm">
            Power demand
            <span className="font-mono tabular-nums text-muted-foreground">{demand}%</span>
          </span>
          <Slider
            min={10}
            max={100}
            step={5}
            value={[demand]}
            onValueChange={(v) => {
              setDemand(v[0] ?? 100);
              setAutoDemand(true);
              currentSim.scram = false;
            }}
          />
          <span className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>Auto moves rods toward this target</span>
            <button type="button" className="underline-offset-2 hover:underline" onClick={() => setAutoDemand((a) => !a)}>
              {autoDemand ? "auto on" : "auto off"}
            </button>
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              audio.playScram();
              currentSim.scram = true;
              setAutoDemand(false);
            }}
          >
            Scram
          </Button>
          <Button variant="secondary" onClick={reset}>
            Reset
          </Button>
          <Button variant="ghost" onClick={() => setRunning((r) => !r)}>
            {running ? "Pause" : "Run"}
          </Button>
          <Button variant="ghost" size="icon" title={muted ? "Unmute" : "Mute"} onClick={() => setMuted(audio.toggleMute())}>
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
        </div>

        {warn ? (
          <p className="text-sm text-warn">Temperatures high — insert rods or scram.</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Watch the core: fuel pins pulse with power, neutrons drift, fission sparks flash. Rods slide smoothly.
          </p>
        )}
      </div>
    </div>
  );
}

const Gauge = memo(function Gauge({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-lg bg-secondary px-3 py-2.5 sm:px-4 sm:py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-base tabular-nums sm:text-lg", warn && "text-warn")}>{value}</p>
    </div>
  );
});
