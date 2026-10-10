import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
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
  const start = createReactorState({ rod: props.initialRod ?? 62, n: 0.2 });
  const sim = useRef<ReactorState>(createReactorState({ ...start }));
  const [view, setView] = useState<ReactorState>(() => createReactorState({ ...start }));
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

      // Auto demand: nudge rods toward target power
      if (autoRef.current && !sim.current.scram) {
        const err = demandRef.current / 100 - sim.current.n;
        if (Math.abs(err) > 0.02) {
          sim.current.rod = Math.max(
            0,
            Math.min(100, sim.current.rod - err * 8 * dt * 12),
          );
        }
      }

      stepReactor(sim.current, dt);

      if (now - lastUI >= 33) {
        lastUI = now;
        setView({
          ...sim.current,
          c: [...sim.current.c],
        });
      }
      if (sim.current.tfuel > TRIP.fuel || sim.current.tcool > TRIP.cool) {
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
      setView({ ...sim.current, c: [...sim.current.c] });
    };
  }, [running]);

  const k = keff(view);
  const powerPct = view.n * 100;
  const warn = view.tfuel > TRIP.fuel || view.tcool > TRIP.cool;
  const T = period(view);
  const rho$ = rhoDollars(view);

  function setRod(v: number) {
    sim.current.rod = v;
    sim.current.scram = false;
    setAutoDemand(false);
    setView({ ...sim.current, c: [...sim.current.c] });
  }

  function reset() {
    const next = createReactorState({ rod: props.initialRod ?? 62, n: 0.2 });
    sim.current = next;
    setView({ ...next, c: [...next.c] });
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
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Control room
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Real-time point kinetics with six delayed groups, Doppler and moderator feedback, and a
          lumped thermal model. Time constants are stretched so you can feel the lag.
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
              sim.current.scram = false;
            }}
          />
          <span className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>Auto moves rods toward this target</span>
            <button
              type="button"
              className="underline-offset-2 hover:underline"
              onClick={() => setAutoDemand((a) => !a)}
            >
              {autoDemand ? "auto on" : "auto off"}
            </button>
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              audio.playScram();
              sim.current.scram = true;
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
          <Button
            variant="ghost"
            size="icon"
            title={muted ? "Unmute" : "Mute"}
            onClick={() => setMuted(audio.toggleMute())}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
        </div>

        {warn ? (
          <p className="text-sm text-warn">Temperatures high — insert rods or scram.</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Try a small rod step and watch period and ρ($). Delayed neutrons set the slow tail after a
            scram.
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
      <p className={cn("mt-1 font-mono text-base tabular-nums sm:text-lg", warn && "text-warn")}>
        {value}
      </p>
    </div>
  );
});

const ReactorSchematic = memo(function ReactorSchematic({
  rod,
  power,
  hot,
  tcool,
  tfuel,
  scram,
  demand,
}: {
  rod: number;
  power: number;
  hot: boolean;
  tcool: number;
  tfuel: number;
  scram: boolean;
  demand?: number;
}) {
  const insert = rod / 100;
  const glow = 0.14 + power * 0.55;
  const coolHue = tcool > 320 ? "var(--color-warn)" : "var(--color-primary)";
  const coreColor = tfuel > 850 ? "var(--color-warn)" : "var(--color-primary)";
  const steams = useMemo(
    () =>
      Array.from({ length: Math.min(8, Math.floor(power * 10) + 2) }, (_, i) => ({
        x: 78 + (i % 6) * 24,
        delay: (i * 0.28) % 2.6,
        dur: 1.6 + (i % 4) * 0.35,
      })),
    [power],
  );
  const neutrons = useMemo(
    () =>
      Array.from({ length: Math.min(12, Math.floor(power * 12) + 3) }, (_, i) => ({
        x: 76 + (i * 13) % 148,
        y: 105 + ((i * 19) % 160),
        delay: (i * 0.18) % 2,
      })),
    [power],
  );
  const fuelCells = useMemo(() => {
    const cells: { x: number; y: number }[] = [];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 6; c++) cells.push({ x: 78 + c * 24, y: 108 + r * 32 });
    return cells;
  }, []);
  const spinDur = Math.max(0.16, 1.5 - power * 1.25);

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <svg viewBox="0 0 410 470" className="h-auto w-full">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={coreColor} stopOpacity={glow} />
            <stop offset="100%" stopColor={coreColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="coolantGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={coolHue} stopOpacity="0.6" />
            <stop offset="100%" stopColor={coolHue} stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="secondaryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="lagGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-border)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--color-secondary)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--color-border)" stopOpacity="0.7" />
          </linearGradient>
          <clipPath id="hpClip">
            <ellipse cx="278" cy="350" rx="28" ry="16" />
          </clipPath>
          <clipPath id="lpClip">
            <ellipse cx="328" cy="350" rx="36" ry="22" />
          </clipPath>
        </defs>

        <g>
          <circle
            cx="28"
            cy="50"
            r="5"
            fill={hot ? "var(--color-warn)" : "var(--color-border)"}
            opacity={hot ? 1 : 0.4}
          >
            {hot && (
              <animate attributeName="opacity" values="1;0.3;1" dur="0.7s" repeatCount="indefinite" />
            )}
          </circle>
          <circle
            cx="28"
            cy="68"
            r="5"
            fill={scram ? "var(--color-destructive)" : "var(--color-border)"}
            opacity={scram ? 1 : 0.4}
          >
            {scram && (
              <animate attributeName="opacity" values="1;0.25;1" dur="0.45s" repeatCount="indefinite" />
            )}
          </circle>
          <text x="38" y="53" fill="var(--color-muted-foreground)" fontSize="8">
            TEMP
          </text>
          <text x="38" y="71" fill="var(--color-muted-foreground)" fontSize="8">
            SCRAM
          </text>
        </g>

        <rect
          x="58"
          y="40"
          width="200"
          height="300"
          rx="16"
          fill="var(--color-secondary)"
          stroke="var(--color-border)"
          strokeWidth="1.2"
        />
        <text x="62" y="34" fill="var(--color-muted-foreground)" fontSize="9">
          pressure vessel
        </text>
        <ellipse
          cx="158"
          cy="190"
          rx="92"
          ry="112"
          fill="url(#coreGlow)"
          className="core-pulse"
          style={{ "--glow-base": glow } as React.CSSProperties}
        />
        <rect x="74" y="96" width="168" height="200" rx="8" fill={coreColor} opacity={glow * 0.45} />
        {fuelCells.map((c, i) => (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            width="18"
            height="26"
            rx="2"
            fill="var(--color-foreground)"
            opacity={0.08 + power * 0.12}
          />
        ))}
        <text x="88" y="86" fill="var(--color-muted-foreground)" fontSize="11">
          core
        </text>
        {neutrons.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r="1.6" fill="var(--color-foreground)" opacity="0.45">
            <animate
              attributeName="opacity"
              values="0;0.65;0"
              dur={`${1.3 + (i % 3) * 0.28}s`}
              begin={`${n.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 94 + i * 28;
          const y = 96 + insert * 155;
          return (
            <g key={i}>
              <rect
                x={x - 3}
                y="46"
                width="16"
                height="12"
                rx="2"
                fill="var(--color-muted-foreground)"
                opacity="0.55"
              />
              <line
                x1={x + 5}
                y1="58"
                x2={x + 5}
                y2={y}
                stroke="var(--color-muted-foreground)"
                strokeWidth="1.2"
                strokeOpacity="0.4"
              />
              <rect x={x} y={y} width="10" height="200" rx="2" fill="var(--color-foreground)" opacity="0.9" />
            </g>
          );
        })}
        {steams.map((s, i) => (
          <circle key={i} cx={s.x} cy="100" r="2.5" fill="var(--color-primary)" opacity="0.3">
            <animate
              attributeName="cy"
              values="105;48"
              dur={`${s.dur}s`}
              begin={`${s.delay}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.45;0.2;0"
              dur={`${s.dur}s`}
              begin={`${s.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

        <path
          d="M258 165 H305 V92 H340 V210 H305 V175 H258"
          fill="none"
          stroke="url(#coolantGrad)"
          strokeWidth="5"
          className="coolant-flow"
        />
        <text x="310" y="84" fill="var(--color-muted-foreground)" fontSize="9">
          primary
        </text>
        <rect
          x="300"
          y="210"
          width="50"
          height="55"
          rx="6"
          fill="var(--color-secondary)"
          stroke="var(--color-border)"
          strokeWidth="0.8"
        />
        <text x="302" y="278" fill="var(--color-muted-foreground)" fontSize="8">
          S/G
        </text>
        <path
          d="M350 240 H370 V318"
          fill="none"
          stroke="url(#secondaryGrad)"
          strokeWidth="3"
          strokeDasharray="5 4"
        >
          <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.6s" repeatCount="indefinite" />
        </path>

        <g transform="translate(305 125)">
          <circle r="14" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
          <g
            className={power > 0.03 ? "turbine-spin" : ""}
            style={{ animationDuration: "0.9s", transformOrigin: "0px 0px" }}
          >
            <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--color-foreground)" strokeWidth="1.5" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="var(--color-foreground)" strokeWidth="1.5" />
          </g>
        </g>
        <text x="322" y="148" fill="var(--color-muted-foreground)" fontSize="8">
          pump
        </text>

        <rect x="242" y="380" width="150" height="12" rx="2" fill="var(--color-border)" opacity="0.55" />
        <ellipse cx="278" cy="350" rx="30" ry="17" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        <line x1="250" y1="350" x2="306" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="1.2" opacity="0.5" />
        <g clipPath="url(#hpClip)">
          <line x1="250" y1="350" x2="308" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3" opacity="0.65" />
          <g
            className={power > 0.04 ? "turbine-spin" : ""}
            style={{ animationDuration: `${spinDur}s`, transformOrigin: "278px 350px" }}
          >
            {[0, 1, 2, 3].map((i) => {
              const x = 260 + i * 10;
              const r = 7 + i * 1.2;
              return <ellipse key={i} cx={x} cy="350" rx="1.8" ry={r} fill="var(--color-foreground)" opacity="0.6" />;
            })}
          </g>
        </g>
        <ellipse cx="328" cy="350" rx="38" ry="23" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        <g clipPath="url(#lpClip)">
          <line x1="292" y1="350" x2="364" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3.5" opacity="0.65" />
          <g
            className={power > 0.04 ? "turbine-spin" : ""}
            style={{ animationDuration: `${spinDur}s`, transformOrigin: "328px 350px" }}
          >
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 304 + i * 11;
              const r = 11 + i * 1.6;
              return <ellipse key={i} cx={x} cy="350" rx="2" ry={r} fill="var(--color-foreground)" opacity="0.55" />;
            })}
          </g>
        </g>
        <line x1="368" y1="350" x2="388" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <rect x="386" y="336" width="22" height="28" rx="3" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.9" />
        <g
          className={power > 0.05 ? "turbine-spin" : ""}
          style={{
            animationDuration: `${Math.max(0.2, 1.4 - power * 1.1)}s`,
            transformOrigin: "397px 350px",
          }}
        >
          <circle cx="397" cy="350" r="8" fill="none" stroke="var(--color-foreground)" strokeWidth="1.1" opacity="0.5" />
          <line x1="397" y1="343" x2="397" y2="357" stroke="var(--color-foreground)" strokeWidth="1.1" />
        </g>
        <text x="258" y="400" fill="var(--color-muted-foreground)" fontSize="8">
          HP
        </text>
        <text x="318" y="400" fill="var(--color-muted-foreground)" fontSize="8">
          LP
        </text>
        <text x="386" y="400" fill="var(--color-muted-foreground)" fontSize="8">
          gen
        </text>
        <text x="62" y="362" fill="var(--color-muted-foreground)" fontSize="10">
          {hot ? "protection margin thin" : scram ? "scram inserted" : "point kinetics · live"}
        </text>
        <rect x="58" y="418" width="200" height="7" rx="3.5" fill="var(--color-secondary)" />
        <rect
          x="58"
          y="418"
          width={Math.min(200, power * 200)}
          height="7"
          rx="3.5"
          fill={hot ? "var(--color-warn)" : "var(--color-primary)"}
          opacity="0.9"
        />
        {demand != null && (
          <line
            x1={58 + Math.min(200, demand * 200)}
            y1="415"
            x2={58 + Math.min(200, demand * 200)}
            y2="428"
            stroke="var(--color-warn)"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />
        )}
        <text x="58" y="440" fill="var(--color-muted-foreground)" fontSize="9">
          power
        </text>
        <text x="230" y="440" fill="var(--color-muted-foreground)" fontSize="9" textAnchor="end">
          {(power * 100).toFixed(0)}%
        </text>
      </svg>
    </div>
  );
});
