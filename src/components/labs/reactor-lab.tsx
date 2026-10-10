import { memo, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

class ReactorAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private initCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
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
      // Audio context error fallback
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
      // Audio context error fallback
    }
  }
}

const audio = new ReactorAudio();

type Sim = {
  n: number;
  tfuel: number;
  tcool: number;
  rod: number;
  scram: boolean;
};

const INITIAL: Sim = { n: 0.18, tfuel: 520, tcool: 295, rod: 62, scram: false };

export function ReactorLab() {
  const sim = useRef<Sim>({ ...INITIAL });
  const [view, setView] = useState<Sim>({ ...INITIAL });
  const [running, setRunning] = useState(true);
  const [muted, setMuted] = useState(false);
  const lastAlarm = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let lastUI = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(sim.current, dt);

      if (now - lastUI >= 33) {
        lastUI = now;
        setView({ ...sim.current });
      }

      if (sim.current.tfuel > 900 || sim.current.tcool > 340) {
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
      setView({ ...sim.current });
    };
  }, [running]);

  const keff = kOf(view);
  const powerPct = view.n * 100;
  const warn = view.tfuel > 900 || view.tcool > 340;

  function setRod(v: number) {
    sim.current.rod = v;
    sim.current.scram = false;
    setView({ ...sim.current });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ReactorSchematic rod={view.rod} power={view.n} hot={warn} tcool={view.tcool} />
      <div className="flex flex-col gap-5">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Control room
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pull rods out to raise reactivity. Fuel Doppler and coolant density push back. A scram
          dumps the rods in. This is a toy — delayed neutrons stretched so you can feel the lag.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Gauge label="Power" value={`${powerPct.toFixed(0)}%`} warn={powerPct > 110} />
          <Gauge label="k-eff" value={keff.toFixed(4)} warn={keff > 1.004} />
          <Gauge label="Fuel" value={`${view.tfuel.toFixed(0)} °C`} warn={view.tfuel > 900} />
          <Gauge label="Coolant" value={`${view.tcool.toFixed(0)} °C`} warn={view.tcool > 340} />
        </div>

        <label className="block">
          <span className="mb-1 flex justify-between text-sm">
            Control rod insertion
            <span className="font-mono tabular-nums text-muted-foreground">{view.rod.toFixed(0)}%</span>
          </span>
          <Slider
            min={0}
            max={100}
            step={1}
            value={[view.rod]}
            onValueChange={(v) => setRod(v[0] ?? 62)}
          />
          <span className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>Withdrawn</span>
            <span>Fully in</span>
          </span>
        </label>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              audio.playScram();
              sim.current.scram = true;
              sim.current.rod = 100;
            }}
          >
            Scram
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              sim.current = { ...INITIAL };
              setView({ ...INITIAL });
            }}
          >
            Reset
          </Button>
          <Button variant="ghost" onClick={() => setRunning((r) => !r)}>
            {running ? "Pause" : "Run"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title={muted ? "Unmute audio" : "Mute audio"}
            onClick={() => {
              const res = audio.toggleMute();
              setMuted(res);
            }}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
        </div>
        {warn ? (
          <p className="text-sm text-warn">
            Temperatures high — insert rods or scram. In a plant, protection systems would trip.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Around 60% insertion holds this model near 100% power once Doppler settles.
          </p>
        )}
      </div>
    </div>
  );
}

function kOf(s: Sim) {
  const rodRho = (52 - s.rod) * 0.00055;
  const doppler = -0.000045 * (s.tfuel - 580);
  const cool = -0.00008 * (s.tcool - 305);
  const scram = s.scram ? -0.06 : 0;
  return 1 + rodRho + doppler + cool + scram;
}

function step(s: Sim, dt: number) {
  if (s.scram) s.rod = Math.min(100, s.rod + 80 * dt);
  const rho = kOf(s) - 1;
  const Lambda = 0.12;
  s.n += (rho / Lambda) * s.n * dt;
  s.n = Math.max(0.002, Math.min(s.n, 1.45));
  const power = s.n;
  s.tfuel += (power * 420 - (s.tfuel - s.tcool) * 1.8) * dt;
  s.tcool += ((s.tfuel - s.tcool) * 0.55 - (s.tcool - 288) * 1.35) * dt;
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
    <div className="rounded-lg bg-secondary px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-lg tabular-nums", warn && "text-warn")}>{value}</p>
    </div>
  );
});

const ReactorSchematic = memo(function ReactorSchematic({
  rod,
  power,
  hot,
  tcool,
}: {
  rod: number;
  power: number;
  hot: boolean;
  tcool: number;
}) {
  const insert = rod / 100;
  const glow = 0.14 + power * 0.55;
  const coolHue = tcool > 320 ? "var(--color-warn)" : "var(--color-primary)";

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <svg viewBox="0 0 360 420" className="h-auto w-full">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={glow} />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="coolantGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={coolHue} stopOpacity="0.5" />
            <stop offset="100%" stopColor={coolHue} stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Vessel */}
        <rect x="48" y="36" width="200" height="300" rx="16" fill="var(--color-secondary)" />

        {/* Core glow */}
        <ellipse cx="148" cy="188" rx="90" ry="110" fill="url(#coreGlow)" className="core-pulse" style={{ "--glow-base": glow } as React.CSSProperties} />

        {/* Core region */}
        <rect
          x="64"
          y="88"
          width="168"
          height="200"
          rx="8"
          fill="var(--color-primary)"
          opacity={glow * 0.55}
        />

        <text x="78" y="78" fill="var(--color-muted-foreground)" fontSize="11">
          core
        </text>

        {/* Control rods */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 84 + i * 30;
          const y = 88 + insert * 150;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width="10"
                height="200"
                rx="2"
                fill="var(--color-foreground)"
                opacity="0.88"
              >
                <animate
                  attributeName="y"
                  to={String(y)}
                  dur="0.35s"
                  fill="freeze"
                />
              </rect>
              {/* rod tip highlight */}
              <rect x={x} y={y} width="10" height="6" rx="1" fill="var(--color-primary)" opacity="0.6" />
            </g>
          );
        })}

        {/* Coolant loop */}
        <path
          d="M248 160 H300 V88 H328 V200 H300 V168 H248"
          fill="none"
          stroke="url(#coolantGrad)"
          strokeWidth="4"
          className="coolant-flow"
        />

        {/* Steam generator / turbine */}
        <rect x="292" y="200" width="44" height="72" rx="6" fill="var(--color-secondary)" />
        <text x="286" y="292" fill="var(--color-muted-foreground)" fontSize="10">
          turbine
        </text>

        {/* Spinning turbine blades */}
        <g className={power > 0.05 ? "turbine-spin" : ""} style={{ animationDuration: `${Math.max(0.4, 2.2 - power * 1.4)}s` }}>
          <circle
            cx="314"
            cy="236"
            r="16"
            fill="none"
            stroke="var(--color-foreground)"
            strokeWidth="2"
          />
          <line x1="314" y1="220" x2="314" y2="252" stroke="var(--color-foreground)" strokeWidth="1.5" />
          <line x1="298" y1="236" x2="330" y2="236" stroke="var(--color-foreground)" strokeWidth="1.5" />
          <line x1="303" y1="225" x2="325" y2="247" stroke="var(--color-foreground)" strokeWidth="1.2" />
          <line x1="325" y1="225" x2="303" y2="247" stroke="var(--color-foreground)" strokeWidth="1.2" />
        </g>

        <text x="58" y="360" fill="var(--color-muted-foreground)" fontSize="11">
          {hot ? "protection margin thin" : "vessel · rods · steam"}
        </text>

        {/* Power indicator bar */}
        <rect x="48" y="380" width="200" height="6" rx="3" fill="var(--color-secondary)" />
        <rect
          x="48"
          y="380"
          width={Math.min(200, power * 200)}
          height="6"
          rx="3"
          fill={hot ? "var(--color-warn)" : "var(--color-primary)"}
          opacity="0.8"
        />
      </svg>
    </div>
  );
});
