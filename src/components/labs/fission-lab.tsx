import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { labAudio } from "@/lib/lab-audio";

type Phase = "idle" | "approach" | "excited" | "split";

// Static arrays allocated once at module load to prevent GC pressure during high-frequency animation ticks
const GRID_LINES = [80, 160, 240];

// Optimization: Pre-compute static flash ray geometries and target strings at module initialization
// to eliminate runtime trigonometric operations, string formatting, and object allocations during flash.
const STATIC_FLASH_RAYS = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    deg,
    x1: 320,
    y1: 140,
    x2Start: 320 + cos * 100,
    y2Start: 140 + sin * 100,
    x2End: String(320 + cos * 130),
    y2End: String(140 + sin * 130),
  };
});

// Optimization: Pre-compute prompt neutron target coordinate strings for particle counts 0..5
// to perform fast O(1) array lookup in Fragments, eliminating useMemo overhead and runtime trig calculations.
const STATIC_NEUTRON_TARGETS = Array.from({ length: 6 }, (_, count) =>
  Array.from({ length: count }, (_, i) => {
    const deg = -55 + i * (110 / Math.max(1, count - 1));
    const rad = (deg * Math.PI) / 180;
    return {
      tx: String(320 + Math.cos(rad) * (160 + i * 15)),
      ty: String(140 + Math.sin(rad) * (95 + i * 12)),
    };
  }),
);

export function FissionLab() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [neutrons, setNeutrons] = useState(3);
  const [delayed, setDelayed] = useState(0);
  const [energyMeV, setEnergyMeV] = useState(0);
  const [auto, setAuto] = useState(false);
  const [chain, setChain] = useState(0);
  const tRef = useRef(0);
  const [flash, setFlash] = useState(false);
  const autoRef = useRef(false);
  autoRef.current = auto;

  useEffect(() => {
    if (phase === "idle" || phase === "split") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current += dt;
      const t = tRef.current;
      if (phase === "approach" && t > 0.85) {
        tRef.current = 0;
        setPhase("excited");
      } else if (phase === "excited" && t > 0.7) {
        tRef.current = 0;
        setFlash(true);
        labAudio.fissionTick();
        setPhase("split");
        setChain((c) => c + 1);
        let e = 0;
        const target = 195 + Math.floor(Math.random() * 10);
        const step = () => {
          e += 12;
          if (e >= target) {
            setEnergyMeV(target);
            return;
          }
          setEnergyMeV(e);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        setTimeout(() => setDelayed(1), 900);
        setTimeout(() => setDelayed(2), 1600);
        setTimeout(() => setFlash(false), 450);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Auto-replay: after split settles, fire again
  useEffect(() => {
    if (phase !== "split" || !auto) return;
    const t = window.setTimeout(() => {
      if (!autoRef.current) return;
      fire();
    }, 2800);
    return () => window.clearTimeout(t);
  }, [phase, auto]);

  function fire() {
    tRef.current = 0;
    setNeutrons(2 + Math.floor(Math.random() * 2));
    setDelayed(0);
    setEnergyMeV(0);
    setFlash(false);
    labAudio.click();
    setPhase("approach");
  }

  function reset() {
    tRef.current = 0;
    setFlash(false);
    setDelayed(0);
    setEnergyMeV(0);
    setAuto(false);
    setChain(0);
    setPhase("idle");
  }

  const caption =
    phase === "idle"
      ? "U-235 nucleus at rest. A thermal neutron can be captured."
      : phase === "approach"
        ? "Neutron approaching — capture cross-section is high for slow neutrons."
        : phase === "excited"
          ? "Compound nucleus U-236* oscillating — about to scission."
          : `Fragments separating. ${neutrons} prompt neutrons + ${delayed} delayed · ~${energyMeV || "…"} MeV.`;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="overflow-hidden rounded-xl bg-card shadow-border">
        <svg viewBox="0 0 640 280" className="h-auto w-full text-primary">
          <defs>
            <radialGradient id="nucleusGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
            </radialGradient>
            <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g stroke="currentColor" strokeOpacity="0.04" strokeWidth="0.5">
            {GRID_LINES.map((y) => (
              <line key={y} x1="20" y1={y} x2="620" y2={y} />
            ))}
          </g>

          <text x="24" y="36" fill="var(--color-muted-foreground)" fontSize="12" fontFamily="var(--font-mono)">
            {phase === "split" ? "Kr-92 + Ba-141 + n + γ" : "U-235"}
          </text>

          {chain > 0 && (
            <text x="616" y="36" textAnchor="end" fill="var(--color-muted-foreground)" fontSize="11" fontFamily="var(--font-mono)">
              chain ×{chain}
            </text>
          )}

          {flash && (
            <>
              <circle cx="320" cy="140" fill="var(--color-primary)" opacity="0.7">
                <animate attributeName="r" from="12" to="120" dur="0.4s" fill="freeze" />
                <animate attributeName="opacity" from="0.8" to="0" dur="0.4s" fill="freeze" />
              </circle>
              {STATIC_FLASH_RAYS.map((ray) => (
                <line
                  key={ray.deg}
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2Start}
                  y2={ray.y2Start}
                  stroke="var(--color-warn)"
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                >
                  <animate attributeName="stroke-opacity" from="0.8" to="0" dur="0.45s" fill="freeze" />
                  <animate attributeName="x2" from="320" to={ray.x2End} dur="0.45s" fill="freeze" />
                  <animate attributeName="y2" from="140" to={ray.y2End} dur="0.45s" fill="freeze" />
                </line>
              ))}
            </>
          )}

          <Nucleus phase={phase} />
          {(phase === "idle" || phase === "approach") && <Incoming phase={phase} />}
          {phase === "split" && <Fragments n={neutrons} delayed={delayed} />}

          {phase === "split" && (
            <text x="320" y="258" textAnchor="middle" fill="var(--color-warn)" fontSize="13" fontFamily="var(--font-mono)">
              {energyMeV > 0 ? `~${energyMeV} MeV released` : "…"}
            </text>
          )}
        </svg>
      </div>

      <p className="lab-caption">{caption}</p>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={fire} disabled={phase === "approach" || phase === "excited"}>
          Fire a slow neutron
        </Button>
        <Button
          variant={auto ? "secondary" : "outline"}
          onClick={() => {
            const next = !auto;
            setAuto(next);
            if (next && (phase === "idle" || phase === "split")) fire();
          }}
        >
          {auto ? "Stop auto" : "Auto-replay"}
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
        {phase === "split" && (
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            prompt n: {neutrons} · delayed n: {delayed}
          </span>
        )}
      </div>
    </div>
  );
}

// Optimization: Memoize SVG subcomponents to skip VDOM re-renders during high-frequency
// RAF energy counter updates (`setEnergyMeV` firing ~16-20 times per split event).
const Incoming = memo(function Incoming({ phase }: { phase: "idle" | "approach" }) {
  return (
    <g>
      {phase === "approach" && (
        <line x1="36" y1="140" x2="290" y2="140" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" strokeDasharray="4 6">
          <animate attributeName="stroke-opacity" from="0.3" to="0" dur="0.85s" fill="freeze" />
        </line>
      )}
      <circle cx="36" cy="140" r="6.5" fill="currentColor" filter="url(#softGlow)">
        {phase === "approach" ? (
          <animate attributeName="cx" from="36" to="290" dur="0.85s" fill="freeze" />
        ) : (
          <animate attributeName="cx" values="36;52;36" dur="1.8s" repeatCount="indefinite" />
        )}
      </circle>
    </g>
  );
});

const Nucleus = memo(function Nucleus({ phase }: { phase: Phase }) {
  if (phase === "split") return null;
  const wobble = phase === "excited";
  return (
    <g transform="translate(320 140)" className={phase === "idle" ? "breathe" : undefined}>
      <circle r="55" fill="url(#nucleusGlow)" />
      <ellipse rx={wobble ? 48 : 40} ry={wobble ? 30 : 38} fill="var(--color-foreground)" opacity="0.94">
        {wobble ? (
          <>
            <animate attributeName="rx" values="40;56;28;52;40" dur="0.7s" repeatCount="indefinite" />
            <animate attributeName="ry" values="38;26;44;30;38" dur="0.7s" repeatCount="indefinite" />
          </>
        ) : null}
      </ellipse>
      <circle cx="-10" cy="-6" r="7.5" fill="var(--color-primary)" />
      <circle cx="12" cy="8" r="7" fill="var(--color-muted-foreground)" />
      <circle cx="4" cy="-12" r="6.5" fill="var(--color-primary)" />
      <circle cx="-6" cy="10" r="6" fill="var(--color-muted-foreground)" />
      <circle cx="14" cy="-4" r="5.5" fill="var(--color-primary)" opacity="0.8" />
      <circle cx="-14" cy="4" r="5" fill="var(--color-muted-foreground)" opacity="0.75" />
    </g>
  );
});

const Fragments = memo(function Fragments({ n, delayed }: { n: number; delayed: number }) {
  // Fast O(1) static lookup from pre-computed tables: 0 runtime array allocations or trig math
  const targets = STATIC_NEUTRON_TARGETS[n] ?? STATIC_NEUTRON_TARGETS[0]!;
  return (
    <g>
      <g>
        <ellipse cx="320" cy="140" rx="26" ry="19" fill="var(--color-foreground)">
          <animate attributeName="cx" from="320" to="125" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="72" dur="0.95s" fill="freeze" />
        </ellipse>
        <text x="95" y="56" fill="var(--color-muted-foreground)" fontSize="11">lighter fragment</text>
      </g>
      <g>
        <ellipse cx="320" cy="140" rx="30" ry="22" fill="var(--color-foreground)">
          <animate attributeName="cx" from="320" to="525" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="210" dur="0.95s" fill="freeze" />
        </ellipse>
        <text x="495" y="245" fill="var(--color-muted-foreground)" fontSize="11">heavier fragment</text>
      </g>
      {targets.map((pt, i) => (
        <circle key={i} r="5.5" fill="currentColor" filter="url(#softGlow)" cx="320" cy="140">
          <animate attributeName="cx" from="320" to={pt.tx} dur="0.8s" fill="freeze" />
          <animate attributeName="cy" from="140" to={pt.ty} dur="0.8s" fill="freeze" />
        </circle>
      ))}
      {delayed >= 1 && (
        <circle cx="150" cy="90" r="4.5" fill="var(--color-warn)" opacity="0.9">
          <animate attributeName="cy" values="90;60" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}
      {delayed >= 2 && (
        <circle cx="500" cy="200" r="4.5" fill="var(--color-warn)" opacity="0.9">
          <animate attributeName="cy" values="200;170" dur="1.4s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
});
