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
  const spinDur = Math.max(0.22, 1.8 - power * 1.4);

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <svg viewBox="0 0 380 440" className="h-auto w-full">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={coreColor} stopOpacity={glow} /><stop offset="100%" stopColor={coreColor} stopOpacity="0" /></radialGradient>
          <linearGradient id="coolantGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={coolHue} stopOpacity="0.6" /><stop offset="100%" stopColor={coolHue} stopOpacity="0.18" /></linearGradient>
          <linearGradient id="secondaryGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.1" /></linearGradient>
        </defs>
        <g>
          <circle cx="28" cy="50" r="5" fill={hot ? "var(--color-warn)" : "var(--color-border)"} opacity={hot ? 1 : 0.4}>{hot && <animate attributeName="opacity" values="1;0.3;1" dur="0.7s" repeatCount="indefinite" />}</circle>
          <circle cx="28" cy="68" r="5" fill={scram ? "var(--color-destructive)" : "var(--color-border)"} opacity={scram ? 1 : 0.4}>{scram && <animate attributeName="opacity" values="1;0.25;1" dur="0.45s" repeatCount="indefinite" />}</circle>
          <text x="38" y="53" fill="var(--color-muted-foreground)" fontSize="8">TEMP</text>
          <text x="38" y="71" fill="var(--color-muted-foreground)" fontSize="8">SCRAM</text>
        </g>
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
        <path d="M350 240 H365 V300 H280 V320" fill="none" stroke="url(#secondaryGrad)" strokeWidth="3" strokeDasharray="5 4"><animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.6s" repeatCount="indefinite" /></path>
        <g transform="translate(305 125)">
          <circle r="14" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
          <g className={power > 0.03 ? "turbine-spin" : ""} style={{ animationDuration: "0.9s", transformOrigin: "0px 0px" }}>
            <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--color-foreground)" strokeWidth="1.5" /><line x1="0" y1="-8" x2="0" y2="8" stroke="var(--color-foreground)" strokeWidth="1.5" />
          </g>
        </g>
        <text x="322" y="148" fill="var(--color-muted-foreground)" fontSize="8">pump</text>

        {/* Enhanced multi-stage turbine */}
        <rect x="248" y="310" width="72" height="62" rx="8" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={256 + i * 14} y1="312" x2={256 + i * 14} y2="370" stroke="var(--color-border)" strokeWidth="0.8" strokeOpacity="0.5" />)}
        <text x="252" y="388" fill="var(--color-muted-foreground)" fontSize="9">turbine</text>
        <path d="M280 310 L285 300 L295 300 L300 310" fill="var(--color-primary)" opacity={0.15 + power * 0.25} />
        {power > 0.05 && [0, 1, 2, 3].map((i) => (
          <circle key={i} cx={288 + (i % 2) * 4} cy="305" r="1.5" fill="var(--color-primary)" opacity="0.5">
            <animate attributeName="cy" values="302;318" dur={`${0.5 + i * 0.12}s`} begin={`${i * 0.15}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0.2;0" dur={`${0.5 + i * 0.12}s`} begin={`${i * 0.15}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "284px 341px" }}>
          <circle cx="284" cy="341" r="22" fill="none" stroke="var(--color-foreground)" strokeWidth="1.5" opacity="0.7" />
          <circle cx="284" cy="341" r="16" fill="none" stroke="var(--color-foreground)" strokeWidth="1" opacity="0.4" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            return <line key={i} x1="284" y1="341" x2={284 + Math.cos(a) * 20} y2={341 + Math.sin(a) * 20} stroke="var(--color-foreground)" strokeWidth="1.6" strokeLinecap="round" />;
          })}
          <circle cx="284" cy="341" r="5" fill="var(--color-primary)" opacity="0.85" />
          <circle cx="284" cy="341" r="2.5" fill="var(--color-foreground)" />
        </g>
        <line x1="306" y1="341" x2="328" y2="341" stroke="var(--color-muted-foreground)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "317px 341px" }}>
          <line x1="312" y1="337" x2="322" y2="345" stroke="var(--color-foreground)" strokeWidth="1" opacity="0.5" />
          <line x1="312" y1="345" x2="322" y2="337" stroke="var(--color-foreground)" strokeWidth="1" opacity="0.5" />
        </g>
        {power > 0.08 && [0, 1, 2].map((i) => (
          <circle key={i} cx={270 + i * 8} cy="368" r="2" fill="var(--color-primary)" opacity="0.3">
            <animate attributeName="cy" values="366;390" dur={`${1.1 + i * 0.2}s`} begin={`${i * 0.25}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0.15;0" dur={`${1.1 + i * 0.2}s`} begin={`${i * 0.25}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="1.5;3;2" dur={`${1.1 + i * 0.2}s`} begin={`${i * 0.25}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <path d="M268 355 A18 18 0 0 1 300 355" fill="none" stroke="var(--color-border)" strokeWidth="2" strokeLinecap="round" />
        <path d="M268 355 A18 18 0 0 1 300 355" fill="none" stroke={power > 0.8 ? "var(--color-warn)" : "var(--color-primary)"} strokeWidth="2" strokeLinecap="round" strokeDasharray={`${Math.min(40, power * 42)} 50`} opacity="0.8" />

        <rect x="328" y="326" width="42" height="32" rx="5" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />
        <text x="330" y="372" fill="var(--color-muted-foreground)" fontSize="8">gen</text>
        <g className={power > 0.05 ? "turbine-spin" : ""} style={{ animationDuration: `${Math.max(0.25, 1.6 - power * 1.2)}s`, transformOrigin: "349px 342px" }}>
          <circle cx="349" cy="342" r="9" fill="none" stroke="var(--color-foreground)" strokeWidth="1.2" opacity="0.5" />
          <line x1="349" y1="334" x2="349" y2="350" stroke="var(--color-foreground)" strokeWidth="1.2" />
          <line x1="341" y1="342" x2="357" y2="342" stroke="var(--color-foreground)" strokeWidth="1.2" />
        </g>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={336 + i * 9} cy="355" r="2.5" fill={power > 0.1 ? "var(--color-ok)" : "var(--color-border)"} opacity={power > 0.1 ? 0.9 : 0.35}>
            {power > 0.1 && <animate attributeName="opacity" values="0.45;1;0.45" dur={`${0.7 + i * 0.12}s`} repeatCount="indefinite" />}
          </circle>
        ))}

        <text x="62" y="362" fill="var(--color-muted-foreground)" fontSize="10">{hot ? "protection margin thin" : scram ? "scram inserted" : "vessel · rods · steam · flux · loop"}</text>
        <rect x="58" y="390" width="200" height="7" rx="3.5" fill="var(--color-secondary)" />
        <rect x="58" y="390" width={Math.min(200, power * 200)} height="7" rx="3.5" fill={hot ? "var(--color-warn)" : "var(--color-primary)"} opacity="0.9">
          <animate attributeName="opacity" values="0.75;0.95;0.75" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <text x="58" y="412" fill="var(--color-muted-foreground)" fontSize="9">power</text>
        <text x="230" y="412" fill="var(--color-muted-foreground)" fontSize="9" textAnchor="end">{(power * 100).toFixed(0)}%</text>
      </svg>
    </div>
  );
});
