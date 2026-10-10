import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

class ReactorAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  public toggleMute(): boolean { this.muted = !this.muted; return this.muted; }
  public isMuted(): boolean { return this.muted; }
  private initCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.35);
    } catch {}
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
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.2);
    } catch {}
  }
}
const audio = new ReactorAudio();
type Sim = { n: number; tfuel: number; tcool: number; rod: number; scram: boolean };
const INITIAL: Sim = { n: 0.18, tfuel: 520, tcool: 295, rod: 62, scram: false };

export function ReactorLab() {
  const sim = useRef<Sim>({ ...INITIAL });
  const [view, setView] = useState<Sim>({ ...INITIAL });
  const [running, setRunning] = useState(true);
  const [muted, setMuted] = useState(false);
  const lastAlarm = useRef(0);
  useEffect(() => {
    if (!running) return;
    let raf = 0; let last = performance.now(); let lastUI = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      step(sim.current, dt);
      if (now - lastUI >= 33) { lastUI = now; setView({ ...sim.current }); }
      if (sim.current.tfuel > 900 || sim.current.tcool > 340) {
        if (now - lastAlarm.current > 1200) { lastAlarm.current = now; audio.playAlarm(); }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); setView({ ...sim.current }); };
  }, [running]);
  const keff = kOf(view);
  const powerPct = view.n * 100;
  const warn = view.tfuel > 900 || view.tcool > 340;
  function setRod(v: number) { sim.current.rod = v; sim.current.scram = false; setView({ ...sim.current }); }
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ReactorSchematic rod={view.rod} power={view.n} hot={warn} tcool={view.tcool} tfuel={view.tfuel} scram={view.scram} />
      <div className="flex flex-col gap-5">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Control room</p>
        <p className="text-sm leading-relaxed text-muted-foreground">Pull rods out to raise reactivity. Fuel Doppler and coolant density push back. A scram dumps the rods in. This is a toy — delayed neutrons stretched so you can feel the lag.</p>
        <div className="grid grid-cols-2 gap-3">
          <Gauge label="Power" value={`${powerPct.toFixed(0)}%`} warn={powerPct > 110} />
          <Gauge label="k-eff" value={keff.toFixed(4)} warn={keff > 1.004} />
          <Gauge label="Fuel" value={`${view.tfuel.toFixed(0)} °C`} warn={view.tfuel > 900} />
          <Gauge label="Coolant" value={`${view.tcool.toFixed(0)} °C`} warn={view.tcool > 340} />
        </div>
        <label className="block">
          <span className="mb-1 flex justify-between text-sm">Control rod insertion<span className="font-mono tabular-nums text-muted-foreground">{view.rod.toFixed(0)}%</span></span>
          <Slider min={0} max={100} step={1} value={[view.rod]} onValueChange={(v) => setRod(v[0] ?? 62)} />
          <span className="mt-1 flex justify-between text-xs text-muted-foreground"><span>Withdrawn</span><span>Fully in</span></span>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { audio.playScram(); sim.current.scram = true; sim.current.rod = 100; }}>Scram</Button>
          <Button variant="secondary" onClick={() => { sim.current = { ...INITIAL }; setView({ ...INITIAL }); }}>Reset</Button>
          <Button variant="ghost" onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Run"}</Button>
          <Button variant="ghost" size="icon" title={muted ? "Unmute" : "Mute"} onClick={() => setMuted(audio.toggleMute())}>{muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</Button>
        </div>
        {warn ? <p className="text-sm text-warn">Temperatures high — insert rods or scram.</p> : <p className="text-sm text-muted-foreground">Around 60% insertion holds near 100% power once Doppler settles.</p>}
      </div>
    </div>
  );
}

function kOf(s: Sim) {
  return 1 + (52 - s.rod) * 0.00055 - 0.000045 * (s.tfuel - 580) - 0.00008 * (s.tcool - 305) + (s.scram ? -0.06 : 0);
}
function step(s: Sim, dt: number) {
  if (s.scram) s.rod = Math.min(100, s.rod + 80 * dt);
  const rho = kOf(s) - 1;
  s.n += (rho / 0.12) * s.n * dt;
  s.n = Math.max(0.002, Math.min(s.n, 1.45));
  s.tfuel += (s.n * 420 - (s.tfuel - s.tcool) * 1.8) * dt;
  s.tcool += ((s.tfuel - s.tcool) * 0.55 - (s.tcool - 288) * 1.35) * dt;
}
const Gauge = memo(function Gauge({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-lg bg-secondary px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-mono text-lg tabular-nums", warn && "text-warn")}>{value}</p>
    </div>
  );
});

const ReactorSchematic = memo(function ReactorSchematic({ rod, power, hot, tcool, tfuel, scram }: { rod: number; power: number; hot: boolean; tcool: number; tfuel: number; scram: boolean }) {
  const insert = rod / 100;
  const glow = 0.14 + power * 0.55;
  const coolHue = tcool > 320 ? "var(--color-warn)" : "var(--color-primary)";
  const coreColor = tfuel > 850 ? "var(--color-warn)" : "var(--color-primary)";
  const steams = useMemo(() => Array.from({ length: Math.min(10, Math.floor(power * 12) + 3) }, (_, i) => ({ x: 78 + (i % 6) * 24 + (i % 3) * 4, delay: (i * 0.28) % 2.6, dur: 1.6 + (i % 4) * 0.35 })), [power]);
  const neutrons = useMemo(() => Array.from({ length: Math.min(16, Math.floor(power * 16) + 4) }, (_, i) => ({ x: 76 + (i * 13) % 148, y: 105 + ((i * 19) % 160), delay: (i * 0.18) % 2, nx: ((i * 7) % 20) - 10, ny: ((i * 11) % 28) - 14 })), [power]);
  const fuelCells = useMemo(() => { const cells: { x: number; y: number }[] = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) cells.push({ x: 78 + c * 24, y: 108 + r * 32 }); return cells; }, []);
  const spinDur = Math.max(0.16, 1.5 - power * 1.25);

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <svg viewBox="0 0 410 470" className="h-auto w-full">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={coreColor} stopOpacity={glow} /><stop offset="100%" stopColor={coreColor} stopOpacity="0" /></radialGradient>
          <linearGradient id="coolantGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={coolHue} stopOpacity="0.6" /><stop offset="100%" stopColor={coolHue} stopOpacity="0.18" /></linearGradient>
          <linearGradient id="secondaryGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.1" /></linearGradient>
          <linearGradient id="steelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-muted-foreground)" stopOpacity="0.35" />
            <stop offset="35%" stopColor="var(--color-secondary)" stopOpacity="1" />
            <stop offset="65%" stopColor="var(--color-secondary)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--color-muted-foreground)" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="lagGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-border)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--color-secondary)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--color-border)" stopOpacity="0.7" />
          </linearGradient>
          <clipPath id="hpClip"><ellipse cx="278" cy="350" rx="28" ry="16" /></clipPath>
          <clipPath id="lpClip"><ellipse cx="328" cy="350" rx="36" ry="22" /></clipPath>
        </defs>

        {/* Warning lights */}
        <g>
          <circle cx="28" cy="50" r="5" fill={hot ? "var(--color-warn)" : "var(--color-border)"} opacity={hot ? 1 : 0.4}>{hot && <animate attributeName="opacity" values="1;0.3;1" dur="0.7s" repeatCount="indefinite" />}</circle>
          <circle cx="28" cy="68" r="5" fill={scram ? "var(--color-destructive)" : "var(--color-border)"} opacity={scram ? 1 : 0.4}>{scram && <animate attributeName="opacity" values="1;0.25;1" dur="0.45s" repeatCount="indefinite" />}</circle>
          <text x="38" y="53" fill="var(--color-muted-foreground)" fontSize="8">TEMP</text>
          <text x="38" y="71" fill="var(--color-muted-foreground)" fontSize="8">SCRAM</text>
        </g>

        {/* Pressure vessel */}
        <rect x="58" y="40" width="200" height="300" rx="16" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1.2" />
        <text x="62" y="34" fill="var(--color-muted-foreground)" fontSize="9">pressure vessel</text>
        <ellipse cx="158" cy="190" rx="92" ry="112" fill="url(#coreGlow)" className="core-pulse" style={{ "--glow-base": glow } as React.CSSProperties} />
        <rect x="74" y="96" width="168" height="200" rx="8" fill={coreColor} opacity={glow * 0.45} />
        {fuelCells.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width="18" height="26" rx="2" fill="var(--color-foreground)" opacity={0.08 + power * 0.12}>
            <animate attributeName="opacity" values={`${0.08 + power * 0.1};${0.14 + power * 0.18};${0.08 + power * 0.1}`} dur={`${2.2 + (i % 5) * 0.25}s`} begin={`${(i % 7) * 0.15}s`} repeatCount="indefinite" />
          </rect>
        ))}
        <text x="88" y="86" fill="var(--color-muted-foreground)" fontSize="11">core</text>
        {neutrons.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r="1.6" fill="var(--color-foreground)" opacity="0.45">
            <animate attributeName="opacity" values="0;0.65;0" dur={`${1.3 + (i % 3) * 0.28}s`} begin={`${n.delay}s`} repeatCount="indefinite" />
            <animate attributeName="cx" values={`${n.x};${n.x + n.nx};${n.x}`} dur={`${1.9 + (i % 4) * 0.35}s`} begin={`${n.delay}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${n.y};${n.y + n.ny};${n.y}`} dur={`${2.1 + (i % 3) * 0.3}s`} begin={`${n.delay}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 94 + i * 28; const y = 96 + insert * 155;
          return (
            <g key={i}>
              <rect x={x - 3} y="46" width="16" height="12" rx="2" fill="var(--color-muted-foreground)" opacity="0.55" />
              <line x1={x + 5} y1="58" x2={x + 5} y2={y} stroke="var(--color-muted-foreground)" strokeWidth="1.2" strokeOpacity="0.4" />
              <rect x={x} y={y} width="10" height="200" rx="2" fill="var(--color-foreground)" opacity="0.9" />
              <rect x={x} y={y} width="10" height="7" rx="1.5" fill="var(--color-primary)" opacity="0.7" />
            </g>
          );
        })}
        {steams.map((s, i) => (
          <circle key={i} cx={s.x} cy="100" r="2.5" fill="var(--color-primary)" opacity="0.3">
            <animate attributeName="cy" values="105;48" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.45;0.2;0" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="2;4.5;3" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* Primary loop + S/G + pump */}
        <path d="M258 165 H305 V92 H340 V210 H305 V175 H258" fill="none" stroke="url(#coolantGrad)" strokeWidth="5" className="coolant-flow" />
        <polygon points="280,165 288,161 288,169" fill={coolHue} opacity="0.7"><animate attributeName="opacity" values="0.3;0.85;0.3" dur="1.2s" repeatCount="indefinite" /></polygon>
        <text x="310" y="84" fill="var(--color-muted-foreground)" fontSize="9">primary</text>
        <rect x="300" y="210" width="50" height="55" rx="6" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="308" y1={220 + i * 10} x2="342" y2={220 + i * 10} stroke="var(--color-primary)" strokeWidth="1.5" strokeOpacity="0.35">
            <animate attributeName="stroke-opacity" values="0.2;0.5;0.2" dur={`${1.4 + i * 0.2}s`} repeatCount="indefinite" />
          </line>
        ))}
        <text x="302" y="278" fill="var(--color-muted-foreground)" fontSize="8">S/G</text>
        <path d="M350 240 H370 V318" fill="none" stroke="url(#secondaryGrad)" strokeWidth="3" strokeDasharray="5 4">
          <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.6s" repeatCount="indefinite" />
        </path>
        <g transform="translate(305 125)">
          <circle r="14" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
          <g className={power > 0.03 ? "turbine-spin" : ""} style={{ animationDuration: "0.9s", transformOrigin: "0px 0px" }}>
            <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--color-foreground)" strokeWidth="1.5" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="var(--color-foreground)" strokeWidth="1.5" />
          </g>
        </g>
        <text x="322" y="148" fill="var(--color-muted-foreground)" fontSize="8">pump</text>

        {/* ========== REALISTIC STEAM TURBINE ==========
            Side elevation: HP barrel → crossover → LP barrel → exhaust → gen
        */}

        {/* Concrete foundation */}
        <rect x="242" y="380" width="150" height="12" rx="2" fill="var(--color-border)" opacity="0.55" />
        <rect x="248" y="374" width="14" height="8" rx="1" fill="var(--color-muted-foreground)" opacity="0.35" />
        <rect x="300" y="374" width="14" height="8" rx="1" fill="var(--color-muted-foreground)" opacity="0.35" />
        <rect x="360" y="374" width="14" height="8" rx="1" fill="var(--color-muted-foreground)" opacity="0.35" />

        {/* --- HP section (smaller diameter) --- */}
        <ellipse cx="278" cy="350" rx="30" ry="17" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        {/* Split joint (horizontal flange) */}
        <line x1="250" y1="350" x2="306" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="1.2" opacity="0.5" />
        {/* Flange bolts along joint */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={`hp-b-${i}`} cx={254 + i * 8} cy="350" r="1.3" fill="var(--color-muted-foreground)" opacity="0.55" />
        ))}
        {/* Vertical casing ribs */}
        {[0, 1, 2].map((i) => (
          <ellipse key={`hp-r-${i}`} cx={262 + i * 14} cy="350" rx="2" ry="14" fill="none" stroke="var(--color-border)" strokeWidth="0.9" opacity="0.5" />
        ))}

        {/* HP internal stages */}
        <g clipPath="url(#hpClip)">
          <line x1="250" y1="350" x2="308" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3" opacity="0.65" />
          <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "278px 350px" }}>
            {[0, 1, 2, 3].map((i) => {
              const x = 260 + i * 10;
              const r = 7 + i * 1.2;
              return (
                <g key={i}>
                  <ellipse cx={x} cy="350" rx="1.8" ry={r} fill="var(--color-foreground)" opacity="0.6" />
                  <line x1={x} y1={350 - r + 1} x2={x} y2={350 + r - 1} stroke="var(--color-primary)" strokeWidth="0.7" opacity="0.45" />
                </g>
              );
            })}
          </g>
        </g>

        {/* HP bearing / gland */}
        <rect x="246" y="342" width="8" height="16" rx="2" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />

        {/* Steam chest / stop valve on top of HP */}
        <rect x="268" y="322" width="20" height="12" rx="2" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />
        <rect x="273" y="312" width="10" height="12" rx="1" fill="var(--color-muted-foreground)" opacity="0.4" />
        <line x1="278" y1="300" x2="278" y2="312" stroke="var(--color-primary)" strokeWidth="2.5" opacity="0.55" />
        {power > 0.05 && [0, 1, 2].map((i) => (
          <circle key={`in-${i}`} cx={276 + (i % 2)} cy="308" r="1.3" fill="var(--color-primary)" opacity="0.55">
            <animate attributeName="cy" values="306;328" dur={`${0.5 + i * 0.12}s`} begin={`${i * 0.16}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0.2;0" dur={`${0.5 + i * 0.12}s`} begin={`${i * 0.16}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* Crossover pipe HP → LP */}
        <path d="M306 342 C318 330 318 330 322 342" fill="none" stroke="var(--color-border)" strokeWidth="3" opacity="0.7" />
        <path d="M306 358 C318 370 318 370 322 358" fill="none" stroke="var(--color-border)" strokeWidth="3" opacity="0.7" />

        {/* --- LP section (larger diameter) --- */}
        <ellipse cx="328" cy="350" rx="38" ry="23" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        <line x1="292" y1="350" x2="364" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="1.2" opacity="0.5" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle key={`lp-b-${i}`} cx={296 + i * 8} cy="350" r="1.3" fill="var(--color-muted-foreground)" opacity="0.55" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={`lp-r-${i}`} cx={306 + i * 14} cy="350" rx="2.2" ry={18 + i * 0.8} fill="none" stroke="var(--color-border)" strokeWidth="0.9" opacity="0.5" />
        ))}

        {/* LP internal stages — larger disks */}
        <g clipPath="url(#lpClip)">
          <line x1="292" y1="350" x2="364" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3.5" opacity="0.65" />
          <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "328px 350px" }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 304 + i * 11;
              const r = 11 + i * 1.6;
              return (
                <g key={i}>
                  <ellipse cx={x} cy="350" rx="2" ry={r} fill="var(--color-foreground)" opacity="0.55" />
                  <line x1={x} y1={350 - r + 1} x2={x} y2={350 + r - 1} stroke="var(--color-primary)" strokeWidth="0.7" opacity="0.4" />
                </g>
              );
            })}
          </g>
          {/* Diaphragms */}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={310 + i * 11} cy="350" rx="1" ry={13 + i * 1.4} fill="none" stroke="var(--color-border)" strokeWidth="0.9" opacity="0.4" />
          ))}
        </g>

        {/* LP bearing */}
        <rect x="360" y="340" width="8" height="20" rx="2" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />

        {/* Exhaust hood → condenser direction */}
        <path d="M350 332 Q372 350 350 368" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" opacity="0.85" />
        <path d="M358 338 L380 338 L380 362 L358 362" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" opacity="0.7" />
        {power > 0.08 && [0, 1, 2, 3].map((i) => (
          <circle key={`ex-${i}`} cx={365 + (i % 2) * 5} cy="350" r="1.5" fill="var(--color-primary)" opacity="0.35">
            <animate attributeName="cx" values="360;382" dur={`${0.85 + i * 0.14}s`} begin={`${i * 0.18}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0.12;0" dur={`${0.85 + i * 0.14}s`} begin={`${i * 0.18}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="1.2;2.4;1.6" dur={`${0.85 + i * 0.14}s`} begin={`${i * 0.18}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* Rigid coupling + shaft to generator */}
        <line x1="368" y1="350" x2="388" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <circle cx="378" cy="350" r="5" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
        <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "378px 350px" }}>
          <line x1="374" y1="346" x2="382" y2="354" stroke="var(--color-foreground)" strokeWidth="1" opacity="0.5" />
          <line x1="374" y1="354" x2="382" y2="346" stroke="var(--color-foreground)" strokeWidth="1" opacity="0.5" />
        </g>

        {/* Generator */}
        <rect x="386" y="336" width="22" height="28" rx="3" fill="url(#steelGrad)" stroke="var(--color-border)" strokeWidth="0.9" />
        <line x1="386" y1="350" x2="408" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="1" opacity="0.4" />
        <g className={power > 0.05 ? "turbine-spin" : ""} style={{ animationDuration: `${Math.max(0.2, 1.4 - power * 1.1)}s`, transformOrigin: "397px 350px" }}>
          <circle cx="397" cy="350" r="8" fill="none" stroke="var(--color-foreground)" strokeWidth="1.1" opacity="0.5" />
          <line x1="397" y1="343" x2="397" y2="357" stroke="var(--color-foreground)" strokeWidth="1.1" />
          <line x1="390" y1="350" x2="404" y2="350" stroke="var(--color-foreground)" strokeWidth="1.1" />
        </g>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={390 + i * 7} cy="370" r="2.2" fill={power > 0.1 ? "var(--color-ok)" : "var(--color-border)"} opacity={power > 0.1 ? 0.9 : 0.35}>
            {power > 0.1 && <animate attributeName="opacity" values="0.4;1;0.4" dur={`${0.7 + i * 0.12}s`} repeatCount="indefinite" />}
          </circle>
        ))}

        <text x="258" y="400" fill="var(--color-muted-foreground)" fontSize="8">HP</text>
        <text x="318" y="400" fill="var(--color-muted-foreground)" fontSize="8">LP</text>
        <text x="386" y="400" fill="var(--color-muted-foreground)" fontSize="8">gen</text>

        <text x="62" y="362" fill="var(--color-muted-foreground)" fontSize="10">{hot ? "protection margin thin" : scram ? "scram inserted" : "vessel · rods · steam · flux · loop"}</text>
        <rect x="58" y="418" width="200" height="7" rx="3.5" fill="var(--color-secondary)" />
        <rect x="58" y="418" width={Math.min(200, power * 200)} height="7" rx="3.5" fill={hot ? "var(--color-warn)" : "var(--color-primary)"} opacity="0.9">
          <animate attributeName="opacity" values="0.75;0.95;0.75" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <text x="58" y="440" fill="var(--color-muted-foreground)" fontSize="9">power</text>
        <text x="230" y="440" fill="var(--color-muted-foreground)" fontSize="9" textAnchor="end">{(power * 100).toFixed(0)}%</text>
      </svg>
    </div>
  );
});
