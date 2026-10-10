import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Phase = "idle" | "approach" | "excited" | "split";

export function FissionLab() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [neutrons, setNeutrons] = useState(3);
  const tRef = useRef(0);
  const [flash, setFlash] = useState(false);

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
        setPhase("split");
        setTimeout(() => setFlash(false), 450);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  function fire() {
    tRef.current = 0;
    setNeutrons(2 + Math.floor(Math.random() * 2));
    setFlash(false);
    setPhase("approach");
  }

  return (
    <div className="flex flex-col gap-6">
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

          {/* Background grid hint */}
          <g stroke="currentColor" strokeOpacity="0.04" strokeWidth="0.5">
            {[80, 160, 240].map((y) => (
              <line key={y} x1="20" y1={y} x2="620" y2={y} />
            ))}
          </g>

          <text
            x="24"
            y="36"
            fill="var(--color-muted-foreground)"
            fontSize="12"
            fontFamily="var(--font-mono)"
          >
            {phase === "split" ? "Kr-92 + Ba-141 + n + ~200 MeV" : "U-235"}
          </text>

          {flash && (
            <>
              <circle cx="320" cy="140" fill="var(--color-primary)" opacity="0.7">
                <animate attributeName="r" from="12" to="120" dur="0.4s" fill="freeze" />
                <animate attributeName="opacity" from="0.8" to="0" dur="0.4s" fill="freeze" />
              </circle>
              {/* Gamma rays */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1="320"
                    y1="140"
                    x2={320 + Math.cos(rad) * 100}
                    y2={140 + Math.sin(rad) * 100}
                    stroke="var(--color-warn)"
                    strokeWidth="1.5"
                    strokeOpacity="0.7"
                  >
                    <animate attributeName="stroke-opacity" from="0.8" to="0" dur="0.45s" fill="freeze" />
                    <animate attributeName="x2" from="320" to={String(320 + Math.cos(rad) * 130)} dur="0.45s" fill="freeze" />
                    <animate attributeName="y2" from="140" to={String(140 + Math.sin(rad) * 130)} dur="0.45s" fill="freeze" />
                  </line>
                );
              })}
            </>
          )}

          <Nucleus phase={phase} />
          {(phase === "idle" || phase === "approach") && <Incoming phase={phase} />}
          {phase === "split" && <Fragments n={neutrons} />}

          {phase === "split" && (
            <text
              x="320"
              y="260"
              textAnchor="middle"
              fill="var(--color-warn)"
              fontSize="13"
              fontFamily="var(--font-mono)"
              opacity="0"
            >
              ~200 MeV released
              <animate attributeName="opacity" from="0" to="0.9" dur="0.5s" begin="0.3s" fill="freeze" />
            </text>
          )}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={fire} disabled={phase === "approach" || phase === "excited"}>
          Fire a slow neutron
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            tRef.current = 0;
            setFlash(false);
            setPhase("idle");
          }}
        >
          Reset
        </Button>
        <p className="text-sm text-muted-foreground">
          {phase === "idle" && "U-235 waits. A thermal neutron can be captured."}
          {phase === "approach" && "Neutron approaching the nucleus."}
          {phase === "excited" && "U-236 compound nucleus — oscillating, about to split."}
          {phase === "split" &&
            `Fragments fly apart. ${neutrons} free neutrons and about 200 MeV of heat.`}
        </p>
      </div>
    </div>
  );
}

function Incoming({ phase }: { phase: "idle" | "approach" }) {
  return (
    <g>
      {phase === "approach" && (
        <line
          x1="36"
          y1="140"
          x2="290"
          y2="140"
          stroke="currentColor"
          strokeOpacity="0.15"
          strokeWidth="2"
          strokeDasharray="4 6"
        >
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
}

function Nucleus({ phase }: { phase: Phase }) {
  if (phase === "split") return null;
  const wobble = phase === "excited";
  return (
    <g transform="translate(320 140)" className={phase === "idle" ? "breathe" : undefined}>
      <circle r="55" fill="url(#nucleusGlow)" />
      <ellipse
        rx={wobble ? 48 : 40}
        ry={wobble ? 30 : 38}
        fill="var(--color-foreground)"
        opacity="0.94"
      >
        {wobble ? (
          <>
            <animate attributeName="rx" values="40;56;28;52;40" dur="0.7s" repeatCount="indefinite" />
            <animate attributeName="ry" values="38;26;44;30;38" dur="0.7s" repeatCount="indefinite" />
          </>
        ) : null}
      </ellipse>
      {/* Internal nucleons */}
      <circle cx="-10" cy="-6" r="7.5" fill="var(--color-primary)" />
      <circle cx="12" cy="8" r="7" fill="var(--color-muted-foreground)" />
      <circle cx="4" cy="-12" r="6.5" fill="var(--color-primary)" />
      <circle cx="-6" cy="10" r="6" fill="var(--color-muted-foreground)" />
      <circle cx="14" cy="-4" r="5.5" fill="var(--color-primary)" opacity="0.8" />
      <circle cx="-14" cy="4" r="5" fill="var(--color-muted-foreground)" opacity="0.75" />
    </g>
  );
}

function Fragments({ n }: { n: number }) {
  const neutronAngles = Array.from({ length: n }, (_, i) => -55 + i * (110 / Math.max(1, n - 1)) + (Math.random() - 0.5) * 12);
  return (
    <g>
      {/* Lighter fragment with internal structure */}
      <g>
        <ellipse cx="320" cy="140" rx="26" ry="19" fill="var(--color-foreground)">
          <animate attributeName="cx" from="320" to="125" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="72" dur="0.95s" fill="freeze" />
          <animate attributeName="rx" from="26" to="22" dur="0.95s" fill="freeze" />
          <animate attributeName="opacity" from="1" to="0.92" dur="0.95s" fill="freeze" />
        </ellipse>
        <circle cx="320" cy="140" r="4" fill="var(--color-primary)">
          <animate attributeName="cx" from="320" to="120" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="68" dur="0.95s" fill="freeze" />
        </circle>
        <text x="95" y="56" fill="var(--color-muted-foreground)" fontSize="11">
          lighter fragment
        </text>
      </g>

      {/* Heavier fragment */}
      <g>
        <ellipse cx="320" cy="140" rx="30" ry="22" fill="var(--color-foreground)">
          <animate attributeName="cx" from="320" to="525" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="210" dur="0.95s" fill="freeze" />
          <animate attributeName="rx" from="30" to="26" dur="0.95s" fill="freeze" />
        </ellipse>
        <circle cx="320" cy="140" r="4.5" fill="var(--color-primary)">
          <animate attributeName="cx" from="320" to="530" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="205" dur="0.95s" fill="freeze" />
        </circle>
        <circle cx="320" cy="140" r="3.5" fill="var(--color-muted-foreground)">
          <animate attributeName="cx" from="320" to="518" dur="0.95s" fill="freeze" />
          <animate attributeName="cy" from="140" to="216" dur="0.95s" fill="freeze" />
        </circle>
        <text x="495" y="245" fill="var(--color-muted-foreground)" fontSize="11">
          heavier fragment
        </text>
      </g>

      {/* Free neutrons */}
      {neutronAngles.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const tx = 320 + Math.cos(rad) * (160 + i * 15);
        const ty = 140 + Math.sin(rad) * (95 + i * 12);
        return (
          <g key={i}>
            <line
              x1="320"
              y1="140"
              x2={tx}
              y2={ty}
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.5"
              strokeDasharray="3 5"
            >
              <animate attributeName="stroke-opacity" from="0.4" to="0" dur="0.85s" fill="freeze" />
            </line>
            <circle r="5.5" fill="currentColor" filter="url(#softGlow)" cx="320" cy="140">
              <animate attributeName="cx" from="320" to={String(tx)} dur="0.8s" fill="freeze" />
              <animate attributeName="cy" from="140" to={String(ty)} dur="0.8s" fill="freeze" />
            </circle>
          </g>
        );
      })}
    </g>
  );
}
